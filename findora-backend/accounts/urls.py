from django.urls import path

from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterAPIView,
    LoginAPIView,
    LogoutAPIView,
    ProfileAPIView,
    ChangePasswordAPIView,

    AdminUserListAPIView,
    AdminUserDetailAPIView,
    AdminUserUpdateAPIView,
    AdminUserStatusAPIView,
    AdminUserRoleAPIView,
    AdminUserDeleteAPIView,
    AdminUserStatsAPIView,
)


urlpatterns = [

    # Authentication
    path("register/", RegisterAPIView.as_view(), name="register"),
    path("login/", LoginAPIView.as_view(), name="login"),
    path("logout/", LogoutAPIView.as_view(), name="logout"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),

    # Profile
    path("profile/", ProfileAPIView.as_view(), name="profile"),
    path("change-password/", ChangePasswordAPIView.as_view(), name="change-password"),

    # Admin User Management
    path("users/", AdminUserListAPIView.as_view(), name="admin-user-list"),
    path("users/stats/", AdminUserStatsAPIView.as_view(), name="admin-user-stats"),
    path("users/<int:id>/", AdminUserDetailAPIView.as_view(), name="admin-user-detail"),
    path("users/<int:id>/update/", AdminUserUpdateAPIView.as_view(), name="admin-user-update"),
    path("users/<int:id>/status/", AdminUserStatusAPIView.as_view(), name="admin-user-status"),
    path("users/<int:id>/role/", AdminUserRoleAPIView.as_view(), name="admin-user-role"),
    path("users/<int:id>/delete/", AdminUserDeleteAPIView.as_view(), name="admin-user-delete"),

]