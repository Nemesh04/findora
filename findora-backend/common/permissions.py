
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    """Only Admin users can access."""

    message = "Only administrators can access this resource."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (
                request.user.is_superuser
                or request.user.role == "ADMIN"
            )
        )


class IsModerator(BasePermission):
    """Only Moderator users can access."""

    message = "Only moderators can access this resource."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "MODERATOR"
        )


class IsAdminOrModerator(BasePermission):
    """Admin and Moderator users can access."""

    message = "Admin or Moderator access required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (
                request.user.is_superuser
                or request.user.role in ["ADMIN", "MODERATOR"]
            )
        )


class IsRegularUser(BasePermission):
    """Only regular registered users can access."""

    message = "Regular user access required."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "USER"
        )


class IsOwnerOrAdmin(BasePermission):
    """Object owner or Admin can access."""

    message = "You do not have permission to access this object."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.is_superuser or request.user.role == "ADMIN":
            return True

        return getattr(obj, "user_id", None) == request.user.id


class IsOwnerOrReadOnly(BasePermission):
    """Owner can modify; others can only read."""

    message = "You can only modify your own resources."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        if request.method in SAFE_METHODS:
            return True

        if request.user.is_superuser or request.user.role == "ADMIN":
            return True

        return getattr(obj, "user_id", None) == request.user.id
