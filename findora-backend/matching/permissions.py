
from rest_framework.permissions import BasePermission


class IsMatchParticipant(BasePermission):
    """
    Allow only the lost-report owner or found-report owner
    to access a matching record.
    """

    message = "You do not have permission to access this match."

    def has_object_permission(self, request, view, obj):

        user = request.user

        return (
            obj.lost_report.user_id == user.id
            or obj.found_report.user_id == user.id
            or user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        )


class IsMatchOwner(BasePermission):
    """
    Allow only the lost-report owner to update match status.
    """

    message = "Only the lost report owner can update this match."

    def has_object_permission(self, request, view, obj):

        user = request.user

        return (
            obj.lost_report.user_id == user.id
            or user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        )
