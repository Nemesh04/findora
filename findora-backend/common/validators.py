
from django.core.exceptions import ValidationError
from django.core.validators import validate_email


def validate_email_address(value):

    try:
        validate_email(value.strip())
    except ValidationError:
        raise ValidationError("Enter a valid email address.")


def validate_image_size(image):

    max_size = 5 * 1024 * 1024

    if image.size > max_size:
        raise ValidationError(
            "Image size cannot exceed 5 MB."
        )
