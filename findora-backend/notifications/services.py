
import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from django.db import transaction

from .models import Notification


logger = logging.getLogger(__name__)


class NotificationService:

    @staticmethod
    def broadcast_notification(notification_data, user_id):
        """
        Send notification to the user's private WebSocket group.
        """

        try:
            channel_layer = get_channel_layer()

            if not channel_layer:
                return

            async_to_sync(channel_layer.group_send)(
                f"notifications_{user_id}",
                {
                    "type": "notification_created",
                    "notification": notification_data
                }
            )

        except Exception:
            # Notification is already saved.
            # WebSocket failure should not break the API response.
            logger.exception(
                "Failed to broadcast notification to user %s",
                user_id
            )

    @staticmethod
    def serialize_notification(notification):
        return {
            "id": notification.id,
            "notification_type": notification.notification_type,
            "title": notification.title,
            "message": notification.message,
            "related_object_id": notification.related_object_id,
            "is_read": notification.is_read,
            "created_at": notification.created_at.isoformat()
        }

    @staticmethod
    def create_notification(
        user,
        notification_type,
        title,
        message,
        related_object_id=None
    ):

        if not user or not user.is_active:
            return None

        notification = Notification.objects.create(
            user=user,
            notification_type=notification_type,
            title=title,
            message=message,
            related_object_id=related_object_id
        )

        notification_data = (
            NotificationService.serialize_notification(notification)
        )

        # Broadcast only after the database transaction commits.
        transaction.on_commit(
            lambda data=notification_data, uid=user.id:
                NotificationService.broadcast_notification(data, uid)
        )

        return notification

    @staticmethod
    def create_bulk_notifications(
        users,
        notification_type,
        title,
        message,
        related_object_id=None
    ):

        notifications = [
            Notification(
                user=user,
                notification_type=notification_type,
                title=title,
                message=message,
                related_object_id=related_object_id
            )
            for user in users
            if user and user.is_active
        ]

        created_notifications = Notification.objects.bulk_create(
            notifications
        )

        # Broadcast each created notification after commit.
        for notification in created_notifications:

            notification_data = (
                NotificationService.serialize_notification(notification)
            )

            transaction.on_commit(
                lambda data=notification_data, uid=notification.user_id:
                    NotificationService.broadcast_notification(data, uid)
            )

        return created_notifications
