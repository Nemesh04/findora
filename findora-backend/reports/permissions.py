
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsReportOwnerOrModerator(BasePermission):

    def has_object_permission(self, request, view, obj):

        if request.user.is_staff or request.user.role in [
            "ADMIN", "MODERATOR"
        ]:
            return True

        if request.method in SAFE_METHODS:
            return (
                obj.status == "APPROVED"
                or obj.user_id == request.user.id
            )

        return obj.user_id == request.user.id
