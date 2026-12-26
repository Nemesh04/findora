
from django.urls import path

from .views import (
    NotificationListAPIView,
    NotificationDetailAPIView,
    MarkNotificationReadAPIView,
    MarkAllNotificationsReadAPIView,
    DeleteAllNotificationsAPIView,
)

urlpatterns = [
    path(
        "",
        NotificationListAPIView.as_view(),
        name="notification-list"
    ),

    path(
        "mark-all-read/",
        MarkAllNotificationsReadAPIView.as_view(),
        name="mark-all-read"
    ),

    path(
        "delete-all/",
        DeleteAllNotificationsAPIView.as_view(),
        name="delete-all-notifications"
    ),

    path(
        "<int:pk>/",
        NotificationDetailAPIView.as_view(),
        name="notification-detail"
    ),

    path(
        "<int:pk>/read/",
        MarkNotificationReadAPIView.as_view(),
        name="mark-notification-read"
    ),
]
