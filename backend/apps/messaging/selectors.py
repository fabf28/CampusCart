from django.db import connection


def _fetch_all(sql, params=None):
    with connection.cursor() as cur:
        cur.execute(sql, params or [])
        cols = [col[0] for col in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]


def _fetch_one(sql, params=None):
    with connection.cursor() as cur:
        cur.execute(sql, params or [])
        row = cur.fetchone()
        if row is None:
            return None
        cols = [col[0] for col in cur.description]
        return dict(zip(cols, row))


def list_conversations(student_id):
    """Return all conversations for student_id, ordered by most recent activity."""
    sql = """
        SELECT c.conversation_id,
               c.listing_id,
               c.started_at,
               a.last_message_at,
               other_u.user_id AS other_user_id,
               other_u.fname AS other_fname,
               other_u.lname AS other_lname,
               l.title AS listing_title,
               l.price AS listing_price,
               l.status AS listing_status,
               (
                   SELECT m.content
                   FROM message AS m
                   WHERE m.conversation_id = c.conversation_id
                   ORDER BY m.message_id DESC
                   LIMIT 1
               ) AS last_message,
               (
                   SELECT COUNT(*)
                   FROM message AS m
                   WHERE m.conversation_id = c.conversation_id
                     AND m.sender_id <> %s
                     AND m.is_read = false
               ) AS unread_count
        FROM conversation AS c
        JOIN conversation_activity AS a USING (conversation_id)
        JOIN "user" AS other_u
          ON other_u.user_id = CASE WHEN c.user_id1 = %s THEN c.user_id2 ELSE c.user_id1 END
        LEFT JOIN listing AS l ON l.listing_id = c.listing_id
        WHERE %s IN (c.user_id1, c.user_id2)
        ORDER BY COALESCE(a.last_message_at, c.started_at) DESC, c.conversation_id DESC
    """
    rows = _fetch_all(sql, [student_id, student_id, student_id])
    for row in rows:
        if row.get("listing_price") is not None:
            row["listing_price"] = float(row["listing_price"])
        row["unread_count"] = int(row.get("unread_count") or 0)
    return rows


def get_conversation_detail(conversation_id, student_id):
    """Return conversation metadata if student_id is a participant, else None."""
    sql = """
        SELECT c.conversation_id,
               c.listing_id,
               c.user_id1,
               c.user_id2,
               c.started_at,
               other_u.user_id AS other_user_id,
               other_u.fname AS other_fname,
               other_u.lname AS other_lname,
               l.title AS listing_title,
               l.price AS listing_price,
               l.status AS listing_status
        FROM conversation AS c
        JOIN "user" AS other_u
          ON other_u.user_id = CASE WHEN c.user_id1 = %s THEN c.user_id2 ELSE c.user_id1 END
        LEFT JOIN listing AS l ON l.listing_id = c.listing_id
        WHERE c.conversation_id = %s
          AND %s IN (c.user_id1, c.user_id2)
    """
    row = _fetch_one(sql, [student_id, conversation_id, student_id])
    if row and row.get("listing_price") is not None:
        row["listing_price"] = float(row["listing_price"])
    return row


def list_messages(conversation_id, student_id):
    """Return messages in conversation_id ordered by message_id."""
    sql = """
        SELECT m.message_id,
               m.sender_id,
               m.content,
               m.sent_at,
               m.is_read
        FROM message AS m
        JOIN conversation AS c USING (conversation_id)
        WHERE c.conversation_id = %s
          AND %s IN (c.user_id1, c.user_id2)
        ORDER BY m.message_id
    """
    return _fetch_all(sql, [conversation_id, student_id])


def list_messageable_students(student_id):
    """Return other verified students for starting a general conversation."""
    sql = """
        SELECT u.user_id, u.fname, u.lname
        FROM student AS s
        JOIN "user" AS u USING (user_id)
        WHERE s.is_verified = true AND s.user_id <> %s
        ORDER BY u.fname, u.lname
    """
    return _fetch_all(sql, [student_id])
