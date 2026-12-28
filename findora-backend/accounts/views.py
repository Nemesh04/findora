from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q, Count
from django.contrib.auth import get_user_model

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from common.permissions import IsAdmin

from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    ChangePasswordSerializer,
    AdminUserSerializer,
    AdminUserRoleSerializer,
    AdminUserStatusSerializer,
)

from .services import AuthenticationService

User = get_user_model()


# ==========================================
# AUTHENTICATION
# ==========================================

class RegisterAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "success": True,
                "message": "Registration successful.",
                "data": UserProfileSerializer(user).data,
            }, status=status.HTTP_201_CREATED)

        return Response({
            "success": False,
            "errors": serializer.errors,
        }, status=status.HTTP_400_BAD_REQUEST)


class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "")
        password = request.data.get("password", "")

        if not email or not password:
            return Response({
                "success": False,
                "message": "Email and password are required.",
            }, status=status.HTTP_400_BAD_REQUEST)

        user = AuthenticationService.authenticate_user(
            email, password
        )

        if not user:
            return Response({
                "success": False,
                "message": "Invalid email or password.",
            }, status=status.HTTP_401_UNAUTHORIZED)

        tokens = AuthenticationService.generate_tokens(user)

        return Response({
            "success": True,
            "message": "Login successful.",
            "data": {
                "user": UserProfileSerializer(user).data,
                **tokens,
            },
        })


class LogoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response({
                "success": False,
                "message": "Refresh token is required.",
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response({
                "success": True,
                "message": "Logout successful.",
            })

        except TokenError:
            return Response({
                "success": False,
                "message": "Invalid or expired refresh token.",
            }, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# PROFILE
# ==========================================

class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)

        return Response({
            "success": True,
            "data": serializer.data,
        })

    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "success": True,
                "message": "Profile updated successfully.",
                "data": serializer.data,
            })

        return Response({
            "success": False,
            "errors": serializer.errors,
        }, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response({
                "success": False,
                "errors": serializer.errors,
            }, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        try:
            AuthenticationService.change_password(
                user=request.user,
                old_password=data["old_password"],
                new_password=data["new_password"]
            )

            return Response({
                "success": True,
                "message": (
                    "Password changed successfully. "
                    "Please log in again."
                ),
            })

        except DjangoValidationError as error:
            return Response({
                "success": False,
                "message": error.messages[0],
            }, status=status.HTTP_400_BAD_REQUEST)


# ==========================================
# ADMIN USER MANAGEMENT - HELPERS
# ==========================================

def protect_superuser(user):
    if user.is_superuser:
        raise PermissionDenied(
            "Superuser cannot be modified through User Management."
        )


def protect_last_active_admin(user, new_role=None, new_status=None):
    """
    Prevent removing the last active administrator.
    """

    removes_admin_access = (
        (new_role is not None and new_role != "ADMIN")
        or new_status is False
    )

    if not removes_admin_access:
        return

    if user.role == "ADMIN" and user.is_active:
        active_admins = User.objects.filter(
            role="ADMIN",
            is_active=True
        ).count()

        if active_admins <= 1:
            raise PermissionDenied(
                "You cannot remove the last active administrator."
            )


# ==========================================
# ADMIN USER LIST
# ==========================================

class AdminUserListAPIView(generics.ListAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]

    def get_queryset(self):
        queryset = User.objects.all().order_by("-created_at")

        search = self.request.query_params.get("search")
        role = self.request.query_params.get("role")
        user_status = self.request.query_params.get("status")
        verified = self.request.query_params.get("verified")

        if search:
            queryset = queryset.filter(
                Q(email__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
                | Q(phone__icontains=search)
            )

        if role:
            queryset = queryset.filter(role=role.upper())

        if user_status == "active":
            queryset = queryset.filter(is_active=True)

        elif user_status == "inactive":
            queryset = queryset.filter(is_active=False)

        if verified == "true":
            queryset = queryset.filter(is_verified=True)

        elif verified == "false":
            queryset = queryset.filter(is_verified=False)

        return queryset


# ==========================================
# ADMIN USER DETAIL
# ==========================================

class AdminUserDetailAPIView(generics.RetrieveAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.all()
    lookup_field = "id"


# ==========================================
# ADMIN USER UPDATE
# ==========================================

class AdminUserUpdateAPIView(generics.UpdateAPIView):
    serializer_class = AdminUserSerializer
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.all()
    lookup_field = "id"

    def get_serializer(self, *args, **kwargs):
        kwargs["partial"] = True
        return super().get_serializer(*args, **kwargs)

    def perform_update(self, serializer):
        user = self.get_object()
        protect_superuser(user)
        serializer.save()


# ==========================================
# ADMIN USER STATUS
# ==========================================

class AdminUserStatusAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, id):
        try:
            user = User.objects.get(id=id)
        except User.DoesNotExist:
            return Response({
                "success": False,
                "message": "User not found.",
            }, status=status.HTTP_404_NOT_FOUND)

        if user.id == request.user.id:
            raise PermissionDenied(
                "You cannot change your own account status."
            )

        protect_superuser(user)

        serializer = AdminUserStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data["is_active"]

        protect_last_active_admin(
            user,
            new_status=new_status
        )

        user.is_active = new_status
        user.save(update_fields=["is_active"])

        return Response({
            "success": True,
            "message": (
                "User activated successfully."
                if new_status else "User deactivated successfully."
            ),
            "data": AdminUserSerializer(user).data,
        })


# ==========================================
# ADMIN USER ROLE
# ==========================================

class AdminUserRoleAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, id):
        try:
            user = User.objects.get(id=id)
        except User.DoesNotExist:
            return Response({
                "success": False,
                "message": "User not found.",
            }, status=status.HTTP_404_NOT_FOUND)

        if user.id == request.user.id:
            raise PermissionDenied(
                "You cannot change your own role."
            )

        protect_superuser(user)

        serializer = AdminUserRoleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_role = serializer.validated_data["role"]

        protect_last_active_admin(
            user,
            new_role=new_role
        )

        user.role = new_role

        # Only ADMIN users should have staff access.
        user.is_staff = new_role == "ADMIN"

        user.save(update_fields=["role", "is_staff"])

        return Response({
            "success": True,
            "message": "User role updated successfully.",
            "data": AdminUserSerializer(user).data,
        })


# ==========================================
# ADMIN USER DELETE
# ==========================================

class AdminUserDeleteAPIView(generics.DestroyAPIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    queryset = User.objects.all()
    lookup_field = "id"

    def perform_destroy(self, instance):
        if instance.id == self.request.user.id:
            raise PermissionDenied(
                "You cannot delete your own account."
            )

        protect_superuser(instance)

        protect_last_active_admin(
            instance,
            new_status=False
        )

        instance.delete()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)

        return Response({
            "success": True,
            "message": "User deleted successfully.",
        }, status=status.HTTP_200_OK)


# ==========================================
# ADMIN USER STATISTICS
# ==========================================

class AdminUserStatsAPIView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        stats = User.objects.aggregate(
            total_users=Count("id"),
        )

        return Response({
            "success": True,
            "data": {
                "total_users": stats["total_users"],
                "active_users": User.objects.filter(
                    is_active=True
                ).count(),
                "inactive_users": User.objects.filter(
                    is_active=False
                ).count(),
                "verified_users": User.objects.filter(
                    is_verified=True
                ).count(),
                "unverified_users": User.objects.filter(
                    is_verified=False
                ).count(),
                "admins": User.objects.filter(
                    role="ADMIN"
                ).count(),
                "moderators": User.objects.filter(
                    role="MODERATOR"
                ).count(),
                "regular_users": User.objects.filter(
                    role="USER"
                ).count(),
            }
        })