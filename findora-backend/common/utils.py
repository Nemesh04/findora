
import uuid
import os


def generate_unique_filename(filename):

    extension = os.path.splitext(filename)[1]

    return f"{uuid.uuid4().hex}{extension}"


def normalize_email(email):

    return email.strip().lower()


def get_user_full_name(user):

    return user.get_full_name().strip() or user.email
