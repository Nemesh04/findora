from django.db import models
from django.conf import settings

from reports.models import Report


class ReportMatch(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("ACCEPTED", "Accepted"),
        ("REJECTED", "Rejected"),
        ("EXPIRED", "Expired"),
    ]

    HANDOVER_STATUS_CHOICES = [
        ("NOT_STARTED", "Not Started"),
        ("WAITING_FOR_BOTH", "Waiting for Both"),
        ("WAITING_FOR_LOST_USER", "Waiting for Lost User"),
        ("WAITING_FOR_FOUND_USER", "Waiting for Found User"),
        ("COMPLETED", "Completed"),
    ]

    lost_report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name="lost_matches",
    )

    found_report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name="found_matches",
    )

    matched_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="report_matches",
    )

    category_score = models.FloatField(default=0)
    description_score = models.FloatField(default=0)
    location_score = models.FloatField(default=0)
    date_score = models.FloatField(default=0)
    total_score = models.FloatField(default=0)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING",
    )

    # Handover confirmation
    found_confirmed = models.BooleanField(default=False)
    lost_confirmed = models.BooleanField(default=False)

    found_confirmed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    lost_confirmed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    handover_status = models.CharField(
        max_length=30,
        choices=HANDOVER_STATUS_CHOICES,
        default="NOT_STARTED",
    )

    handover_completed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-total_score", "-created_at"]

        constraints = [
            models.UniqueConstraint(
                fields=["lost_report", "found_report"],
                name="unique_lost_found_match",
            )
        ]

        indexes = [
            models.Index(fields=["status", "total_score"]),
            models.Index(fields=["lost_report", "is_active"]),
            models.Index(fields=["found_report", "is_active"]),
            models.Index(fields=["handover_status"]),
        ]

    def __str__(self):
        return (
            f"Lost #{self.lost_report_id} - "
            f"Found #{self.found_report_id} "
            f"({self.total_score}%)"
        )