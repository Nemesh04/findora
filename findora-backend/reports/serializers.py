
from rest_framework import serializers

from .models import Report, ReportImage
from common.media_utils import validate_uploaded_image


class ReportImageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ReportImage
        fields = [
            "id",
            "image",
            "uploaded_at",
        ]

        read_only_fields = [
            "id",
            "uploaded_at",
        ]

    def validate_image(self, value):
        try:
            validate_uploaded_image(value)
        except Exception as error:
            raise serializers.ValidationError(str(error))

        return value


class ReportSerializer(serializers.ModelSerializer):

    images = ReportImageSerializer(many=True, read_only=True)

    latitude = serializers.DecimalField(
        max_digits=11,
        decimal_places=8,
        required=False,
        allow_null=True
    )

    longitude = serializers.DecimalField(
        max_digits=11,
        decimal_places=8,
        required=False,
        allow_null=True
    )

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = [
            "id",
            "user",
            "user_name",
            "category",
            "category_name",
            "report_type",
            "title",
            "description",
            "item_date",
            "location",
            "city",
            "state",
            "latitude",
            "longitude",
            "images",
            "status",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "user_name",
            "status",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

    def get_user_name(self, obj):
        return obj.user.get_full_name() or obj.user.email

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError(
                "This category is not active."
            )

        return value

    def validate(self, attrs):
        latitude = attrs.get("latitude")
        longitude = attrs.get("longitude")

        if latitude is not None and not -90 <= latitude <= 90:
            raise serializers.ValidationError({
                "latitude": "Latitude must be between -90 and 90."
            })

        if longitude is not None and not -180 <= longitude <= 180:
            raise serializers.ValidationError({
                "longitude": "Longitude must be between -180 and 180."
            })

        return attrs
