
from django.contrib import admin

from .models import Report, ReportImage


class ReportImageInline(admin.TabularInline):
    model = ReportImage
    extra = 0


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "title",
        "report_type",
        "category",
        "user",
        "city",
        "status",
        "created_at",
    )

    list_filter = (
        "report_type",
        "status",
        "category",
        "city",
        "created_at",
    )

    search_fields = (
        "title",
        "description",
        "city",
        "location",
        "user__email",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    inlines = [ReportImageInline]

    list_per_page = 25


@admin.register(ReportImage)
class ReportImageAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "report",
        "uploaded_at",
    )

    list_filter = ("uploaded_at",)
