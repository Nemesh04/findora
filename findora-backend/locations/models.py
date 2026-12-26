
from django.conf import settings
from django.db import models


class Location(models.Model):

    class LocationType(models.TextChoices):
        HOME = "HOME", "Home"
        WORK = "WORK", "Work"
        OTHER = "OTHER", "Other"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_locations"
    )

    label = models.CharField(
        max_length=100,
        default="My Location"
    )

    location_type = models.CharField(
        max_length=10,
        choices=LocationType.choices,
        default=LocationType.OTHER
    )

    address = models.CharField(max_length=255)

    area = models.CharField(max_length=150, blank=True)

    city = models.CharField(max_length=100)

    state = models.CharField(max_length=100)

    country = models.CharField(
        max_length=100,
        default="India"
    )

    postal_code = models.CharField(
        max_length=10,
        blank=True
    )

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True
    )

    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True
    )

    is_default = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_default", "-created_at"]

    def __str__(self):
        return f"{self.label} - {self.city}"

    def save(self, *args, **kwargs):

        if self.is_default:
            Location.objects.filter(
                user=self.user,
                is_default=True
            ).exclude(pk=self.pk).update(
                is_default=False
            )

        super().save(*args, **kwargs)
