
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsLocationOwnerOrAdmin(BasePermission):

    def has_object_permission(self, request, view, obj):

        if request.user.is_staff or request.user.role == "ADMIN":
            return True

        if request.method in SAFE_METHODS:
            return obj.user_id == request.user.id

        return obj.user_id == request.user.id
