from apps.accounts.permissions import IsStudent


def get_optional_student_id(request):
    """Return authenticated student's user_id, or None."""
    user = getattr(request, "user", None)
    if getattr(user, "is_authenticated", False) and getattr(user, "is_student", False):
        return user.user_id
    return None


def get_student_id(request):
    """Return authenticated student's user_id."""
    return request.user.user_id


IsVerifiedStudent = IsStudent
