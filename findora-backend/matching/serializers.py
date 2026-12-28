
from rest_framework import serializers

from .models import ReportMatch


class MatchingSerializer(serializers.ModelSerializer):

    lost_report_title = serializers.CharField(
        source="lost_report.title",
        read_only=True
    )

    found_report_title = serializers.CharField(
        source="found_report.title",
        read_only=True
    )

    found_report_description = serializers.CharField(
        source="found_report.description",
        read_only=True
    )

    found_report_location = serializers.CharField(
        source="found_report.location",
        read_only=True
    )

    found_report_city = serializers.CharField(
        source="found_report.city",
        read_only=True
    )

    lost_user_id = serializers.IntegerField(
        source="lost_report.user_id",
        read_only=True
    )

    found_user_id = serializers.IntegerField(
        source="found_report.user_id",
        read_only=True
    )

    lost_user_name = serializers.SerializerMethodField()
    found_user_name = serializers.SerializerMethodField()
    can_update = serializers.SerializerMethodField()

    def get_lost_user_name(self, obj):
        user = obj.lost_report.user
        return user.get_full_name() or user.username

    def get_found_user_name(self, obj):
        user = obj.found_report.user
        return user.get_full_name() or user.username

    def get_can_update(self, obj):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        user = request.user

        return (
            obj.lost_report.user_id == user.id
            or user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        )

    class Meta:
        model = ReportMatch

        fields = [
            "id",
            "lost_report",
            "lost_report_title",
            "lost_user_id",
            "lost_user_name",
            "found_report",
            "found_report_title",
            "found_report_description",
            "found_report_location",
            "found_report_city",
            "found_user_id",
            "found_user_name",
            "category_score",
            "description_score",
            "location_score",
            "date_score",
            "total_score",
            "status",
            "found_confirmed",
            "lost_confirmed",
            "found_confirmed_at",
            "lost_confirmed_at",
            "handover_status",
            "handover_completed_at",
            "created_at",
            "can_update",
        ]

        read_only_fields = fields
