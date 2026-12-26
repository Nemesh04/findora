
from django.contrib import admin

from .models import Location


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "label",
        "user",
        "city",
        "state",
        "location_type",
        "is_default",
        "created_at",
    )

    list_filter = (
        "location_type",
        "is_default",
        "city",
        "state",
    )

    search_fields = (
        "label",
        "user__email",
        "address",
        "city",
        "state",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )
