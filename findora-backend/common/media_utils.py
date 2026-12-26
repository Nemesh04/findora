
import os
import uuid

from django.core.exceptions import ValidationError
from django.core.files.storage import default_storage


# Allowed image formats
ALLOWED_IMAGE_EXTENSIONS = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
]

# Maximum image size: 5 MB
MAX_IMAGE_SIZE = 5 * 1024 * 1024


def validate_uploaded_image(image):
    """
    Validate uploaded image format and file size.
    """

    if not image:
        raise ValidationError("Please upload an image.")

    extension = os.path.splitext(image.name)[1].lower()

    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            "Only JPG, JPEG, PNG and WEBP images are allowed."
        )

    if image.size > MAX_IMAGE_SIZE:
        raise ValidationError(
            "Image size must not exceed 5 MB."
        )

    return image


def generate_unique_image_name(filename):
    """
    Generate a unique filename for uploaded images.
    """

    extension = os.path.splitext(filename)[1].lower()

    unique_name = f"{uuid.uuid4().hex}{extension}"

    return unique_name


def report_image_upload_path(instance, filename):
    """
    Generate upload path for report images.
    """

    unique_name = generate_unique_image_name(filename)

    return f"reports/items/{unique_name}"


def delete_stored_file(file_field):
    """
    Safely delete a stored file.
    """

    if not file_field:
        return

    if file_field.name and default_storage.exists(file_field.name):
        default_storage.delete(file_field.name)
