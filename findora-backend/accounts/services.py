
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class AuthenticationService:
    """Reusable authentication business logic."""

    @staticmethod
    def register_user(validated_data):

        password = validated_data.pop("password")

        return User.objects.create_user(
            password=password,
            role=User.Role.USER,
            **validated_data
        )

    @staticmethod
    def authenticate_user(email, password):

        user = User.objects.filter(
            email__iexact=email.strip()
        ).first()

        if not user or not user.check_password(password):
            return None

        if not user.is_active:
            return None

        return user

    @staticmethod
    def generate_tokens(user):

        refresh = RefreshToken.for_user(user)

        refresh["role"] = user.role
        refresh["email"] = user.email

        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }

    @staticmethod
    def change_password(user, old_password, new_password):

        if not user.check_password(old_password):
            raise ValidationError("Current password is incorrect.")

        validate_password(new_password, user=user)

        user.set_password(new_password)
        user.save(update_fields=["password"])

        return True

    @staticmethod
    def deactivate_user(user):

        user.is_active = False
        user.save(update_fields=["is_active"])

        return True

    @staticmethod
    def activate_user(user):

        user.is_active = True
        user.save(update_fields=["is_active"])

        return True
