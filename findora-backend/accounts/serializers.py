from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

from rest_framework import serializers

from .services import AuthenticationService

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name",
            "phone", "password", "confirm_password",
        ]

    def validate_email(self, value):
        value = User.objects.normalize_email(value).lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        return AuthenticationService.register_user(validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name",
            "phone", "profile_image", "role",
            "is_verified", "date_joined",
        ]
        read_only_fields = [
            "id", "email", "role",
            "is_verified", "date_joined",
        ]


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })
        return attrs


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "profile_image",
            "role",
            "is_active",
            "is_verified",
            "is_staff",
            "is_superuser",
            "date_joined",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "email",
            "role",
            "is_active",
            "is_verified",
            "is_staff",
            "is_superuser",
            "date_joined",
            "created_at",
        ]


class AdminUserRoleSerializer(serializers.Serializer):
    role = serializers.ChoiceField(
        choices=User.Role.choices
    )


class AdminUserStatusSerializer(serializers.Serializer):
    is_active = serializers.BooleanField()