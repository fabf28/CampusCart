import json
from datetime import date, timedelta
from functools import wraps

from django.contrib.auth.hashers import check_password, make_password
from django.core import signing
from django.db import connection, transaction
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_exempt

from . import queries

TOKEN_SALT = "campuscart.moderation"
TOKEN_MAX_AGE = 7200
PAGE_SIZE = 25
MAX_ID = 2**63 - 1


class ApiError(Exception):
    def __init__(self, status, message):
        self.status = status
        self.message = message


def endpoint(*methods, protected=True):
    def decorate(view):
        @csrf_exempt
        @never_cache
        @wraps(view)
        def handle(request, **ids):
            if request.method not in methods:
                return JsonResponse(
                    {"error": "Method not allowed."}, status=405,
                    headers={"Allow": ", ".join(methods)},
                )
            try:
                if protected:
                    request.moderator_id = moderator_id(request)
                if any(value < 1 or value > MAX_ID for value in ids.values()):
                    raise ApiError(404, "Record not found.")
                return view(request, **ids)
            except ApiError as error:
                return JsonResponse({"error": error.message}, status=error.status)

        return handle
    return decorate


def moderator_id(request):
    scheme, _, token = request.headers.get("Authorization", "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise ApiError(401, "Sign in as a CampusCart administrator.")
    try:
        user_id = signing.loads(token, salt=TOKEN_SALT, max_age=TOKEN_MAX_AGE)
    except signing.BadSignature:
        raise ApiError(401, "Your session has expired. Sign in again.") from None

    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT 1 FROM admin AS a JOIN "user" AS u USING (user_id)
            WHERE u.user_id = %s AND u.user_type = 'admin'
            """,
            [user_id],
        )
        if cursor.fetchone() is None:
            raise ApiError(403, "This account no longer has administrator access.")
    return user_id


def request_data(request):
    if request.content_type != "application/json":
        raise ApiError(415, "Send an application/json request.")
    try:
        data = json.loads(request.body)
    except (ValueError, UnicodeError):
        raise ApiError(400, "Invalid JSON body.") from None
    if not isinstance(data, dict):
        raise ApiError(400, "The JSON body must be an object.")
    return data


def required_text(data, key, label, limit=1000):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > limit or "\x00" in value:
        raise ApiError(400, f"{label} must contain between 1 and {limit} characters.")
    return value.strip()


def optional_date(data, key, label):
    value = data.get(key)
    if value is None:
        return None
    try:
        parsed = date.fromisoformat(value)
    except (ValueError, TypeError):
        raise ApiError(400, f"{label} must use YYYY-MM-DD.") from None
    if value != parsed.isoformat():
        raise ApiError(400, f"{label} must use YYYY-MM-DD.")
    return parsed


def selected_status(request, choices):
    status = request.GET.get("status", "")
    if status and status not in choices:
        raise ApiError(400, "Unknown status filter.")
    return status


def search_term(request):
    value = request.GET.get("q", "").strip()
    if len(value) > 160 or "\x00" in value:
        raise ApiError(400, "Search text must be 160 characters or fewer.")
    return value.lower()


def fetch_rows(cursor, sql, params):
    cursor.execute(sql, params)
    columns = [column.name for column in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


def paginated(request, sql, params):
    try:
        page = int(request.GET.get("page", "1"))
    except ValueError:
        raise ApiError(400, "Page must be a positive integer.") from None
    if not 1 <= page <= 1_000_000:
        raise ApiError(400, "Page is out of range.")
    with connection.cursor() as cursor:
        rows = fetch_rows(cursor, sql, [*params, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE])
    return JsonResponse({"items": rows[:PAGE_SIZE], "page": page, "has_more": len(rows) > PAGE_SIZE})


@endpoint("POST", protected=False)
def login(request):
    data = request_data(request)
    email = required_text(data, "email", "Email", 254).lower()
    password = data.get("password")
    if not isinstance(password, str) or not 1 <= len(password) <= 256:
        raise ApiError(400, "Enter your administrator password.")

    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT u.user_id, u.password, u.fname, u.lname
            FROM "user" AS u JOIN admin AS a USING (user_id)
            WHERE u.email = %s AND u.user_type = 'admin'
            """,
            [email],
        )
        account = cursor.fetchone()

    if account is None:
        make_password(password)
    if account is None or not check_password(password, account[1]):
        raise ApiError(401, "Administrator email or password is incorrect.")

    return JsonResponse({
        "token": signing.dumps(account[0], salt=TOKEN_SALT),
        "name": f"{account[2]} {account[3]}",
        "expires_in": TOKEN_MAX_AGE,
    })


@endpoint("GET")
def reports(request):
    status = selected_status(request, {"open", "resolved"})
    return paginated(request, queries.REPORTS, [status, status])


@endpoint("POST")
def resolve_report(request, report_id):
    action = required_text(request_data(request), "action_taken", "Action taken")
    with transaction.atomic(), connection.cursor() as cursor:
        cursor.execute("SELECT status FROM report WHERE report_id = %s FOR UPDATE", [report_id])
        row = cursor.fetchone()
        if row is None:
            raise ApiError(404, "Report not found.")
        if row[0] != "open":
            raise ApiError(409, "This report has already been resolved.")
        cursor.execute("CALL resolve_report(%s, %s, %s)", [report_id, request.moderator_id, action])
    return JsonResponse({"status": "resolved"})


@endpoint("GET")
def students(request):
    return paginated(request, queries.STUDENTS, [search_term(request)])


def require_student(cursor, student_id, *, lock=False):
    sql = "SELECT user_id FROM student WHERE user_id = %s"
    cursor.execute(sql + " FOR UPDATE" if lock else sql, [student_id])
    if cursor.fetchone() is None:
        raise ApiError(404, "Student not found.")


@endpoint("GET", "POST")
def suspensions(request, student_id):
    if request.method == "GET":
        with connection.cursor() as cursor:
            require_student(cursor, student_id)
            history = fetch_rows(cursor, queries.SUSPENSIONS, [student_id])
        return JsonResponse({"items": history})

    data = request_data(request)
    reason = required_text(data, "reason", "Reason")
    requested_start = optional_date(data, "start_date", "Start date")
    end = optional_date(data, "end_date", "End date")
    duration = data.get("duration_days")
    if duration is not None and (
        type(duration) is not int or not 1 <= duration <= 365 or end is not None
    ):
        raise ApiError(400, "Enter an end date or a duration from 1 to 365 days.")

    with transaction.atomic(), connection.cursor() as cursor:
        require_student(cursor, student_id, lock=True)
        cursor.execute("SELECT CURRENT_DATE")
        today, = cursor.fetchone()
        start = requested_start or today
        if start < today:
            raise ApiError(400, "Start date must be today or later.")
        if duration is not None:
            try:
                end = start + timedelta(days=duration)
            except OverflowError:
                raise ApiError(400, "The resulting end date is out of range.") from None
        if end is not None and end <= start:
            raise ApiError(400, "End date must be after the start date.")

        cursor.execute(
            """
            SELECT 1 FROM suspension
            WHERE student_id = %s
              AND (end_date IS NULL OR end_date > start_date)
              AND (end_date IS NULL OR end_date > %s)
              AND (%s::date IS NULL OR start_date < %s::date)
            LIMIT 1
            """,
            [student_id, start, end, end],
        )
        if cursor.fetchone():
            raise ApiError(409, "Those dates overlap an existing suspension.")

        cursor.execute(
            """
            INSERT INTO suspension (admin_id, student_id, start_date, end_date, reason)
            VALUES (%s, %s, %s, %s, %s) RETURNING suspension_id
            """,
            [request.moderator_id, student_id, start, end, reason],
        )
        suspension_id, = cursor.fetchone()
    return JsonResponse({"suspension_id": suspension_id}, status=201)


@endpoint("POST")
def lift_suspension(request, student_id, suspension_id):
    with transaction.atomic(), connection.cursor() as cursor:
        require_student(cursor, student_id, lock=True)
        cursor.execute(
            "SELECT 1 FROM suspension WHERE suspension_id = %s AND student_id = %s",
            [suspension_id, student_id],
        )
        if cursor.fetchone() is None:
            raise ApiError(404, "Suspension not found for this student.")
        cursor.execute(
            """
            UPDATE suspension SET end_date = CURRENT_DATE
            WHERE suspension_id = %s AND student_id = %s AND start_date <= CURRENT_DATE
              AND (end_date IS NULL OR end_date > CURRENT_DATE)
            """,
            [suspension_id, student_id],
        )
        if cursor.rowcount == 0:
            raise ApiError(409, "Only an active suspension can be lifted.")
    return JsonResponse({"status": "ended"})


@endpoint("GET")
def listings(request):
    status = selected_status(request, {"active", "sold", "withdrawn", "removed"})
    return paginated(request, queries.LISTINGS, [status, status, search_term(request)])


@endpoint("POST")
def take_down_listing(request, listing_id):
    reason = required_text(request_data(request), "reason", "Takedown reason")
    with transaction.atomic(), connection.cursor() as cursor:
        cursor.execute("SELECT status FROM listing WHERE listing_id = %s FOR UPDATE", [listing_id])
        row = cursor.fetchone()
        if row is None:
            raise ApiError(404, "Listing not found.")
        if row[0] != "active":
            raise ApiError(409, "Only an active listing can be taken down.")
        cursor.execute("CALL take_down_listing(%s, %s, %s)", [listing_id, request.moderator_id, reason])
    return JsonResponse({"status": "removed"})
