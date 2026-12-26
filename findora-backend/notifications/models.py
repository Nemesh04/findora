
from django.conf import settings
from django.db import models


class Notification(models.Model):

    class NotificationType(models.TextChoices):
        NEW_MATCH = "NEW_MATCH", "New Match"
        CHAT_MESSAGE = "CHAT_MESSAGE", "Chat Message"
        MATCH_ACCEPTED = "MATCH_ACCEPTED", "Match Accepted"
        MATCH_REJECTED = "MATCH_REJECTED", "Match Rejected"
        REPORT_APPROVED = "REPORT_APPROVED", "Report Approved"
        REPORT_REJECTED = "REPORT_REJECTED", "Report Rejected"
        REPORT_RESOLVED = "REPORT_RESOLVED", "Report Resolved"
        SYSTEM = "SYSTEM", "System Notification"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications"
    )

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices
    )

    title = models.CharField(max_length=200)

    message = models.TextField(max_length=1000)

    related_object_id = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

        indexes = [
            models.Index(fields=["user", "is_read"]),
            models.Index(fields=["user", "-created_at"]),
        ]

    def __str__(self):
        return f"{self.title} - {self.user.email}"
