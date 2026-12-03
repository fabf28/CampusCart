#put these on ur views: permission_classes([IsStudent]) or ([IsCampusAdmin])

from rest_framework.permissions import BasePermission



class IsStudent( BasePermission ):
    message = "Students only"

    def has_permission( self, request, view ):
        user = request.user
        return bool( getattr(user, "is_authenticated", False) and getattr(user, "is_student", False) )



class IsCampusAdmin( BasePermission ):
    message = "Admins only"

    def has_permission( self, request, view ):
        user = request.user
        return bool( getattr(user, "is_authenticated", False) and getattr(user, "is_admin", False) )
