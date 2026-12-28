
from rest_framework import serializers

from .models import Location


class LocationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Location

        fields = [
            "id",
            "label",
            "location_type",
            "address",
            "area",
            "city",
            "state",
            "country",
            "postal_code",
            "latitude",
            "longitude",
            "is_default",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_latitude(self, value):

        if value is not None and not -90 <= value <= 90:
            raise serializers.ValidationError(
                "Latitude must be between -90 and 90."
            )

        return value

    def validate_longitude(self, value):

        if value is not None and not -180 <= value <= 180:
            raise serializers.ValidationError(
                "Longitude must be between -180 and 180."
            )

        return value
