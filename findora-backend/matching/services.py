
from django.db import transaction

from reports.models import Report
from notifications.models import Notification
from notifications.services import NotificationService

from .models import ReportMatch


class MatchingService:

    CATEGORY_WEIGHT = 25
    DESCRIPTION_WEIGHT = 30
    LOCATION_WEIGHT = 25
    DATE_WEIGHT = 20

    @staticmethod
    def calculate_category_score(lost_report, found_report):
        return (
            25.0
            if lost_report.category_id == found_report.category_id
            else 0.0
        )

    @staticmethod
    def calculate_description_score(lost_report, found_report):

        lost_text = set(
            (lost_report.title + " " + lost_report.description)
            .lower().split()
        )

        found_text = set(
            (found_report.title + " " + found_report.description)
            .lower().split()
        )

        if not lost_text or not found_text:
            return 0.0

        common_words = lost_text.intersection(found_text)

        similarity = (
            len(common_words) /
            len(lost_text.union(found_text))
        )

        return round(similarity * 30, 2)

    @staticmethod
    def calculate_location_score(lost_report, found_report):

        if (
            lost_report.latitude is not None
            and lost_report.longitude is not None
            and found_report.latitude is not None
            and found_report.longitude is not None
        ):
            from math import radians, sin, cos, sqrt, atan2

            lat1 = radians(float(lost_report.latitude))
            lon1 = radians(float(lost_report.longitude))
            lat2 = radians(float(found_report.latitude))
            lon2 = radians(float(found_report.longitude))

            earth_radius = 6371

            dlat = lat2 - lat1
            dlon = lon2 - lon1

            a = (
                sin(dlat / 2) ** 2
                + cos(lat1) * cos(lat2)
                * sin(dlon / 2) ** 2
            )

            distance = 2 * earth_radius * atan2(
                sqrt(a),
                sqrt(1 - a)
            )

            if distance <= 1:
                return 25.0
            elif distance <= 5:
                return 20.0
            elif distance <= 10:
                return 15.0
            elif distance <= 25:
                return 10.0
            elif distance <= 50:
                return 5.0

            return 0.0

        if (
            lost_report.city
            and found_report.city
            and lost_report.city.strip().lower()
            == found_report.city.strip().lower()
        ):
            return 15.0

        return 0.0

    @staticmethod
    def calculate_date_score(lost_report, found_report):

        days_difference = abs(
            (lost_report.item_date - found_report.item_date).days
        )

        if days_difference <= 1:
            return 20.0
        elif days_difference <= 3:
            return 16.0
        elif days_difference <= 7:
            return 12.0
        elif days_difference <= 15:
            return 8.0
        elif days_difference <= 30:
            return 4.0

        return 0.0

    @classmethod
    def calculate_total_score(cls, lost_report, found_report):

        category_score = cls.calculate_category_score(
            lost_report, found_report
        )

        description_score = cls.calculate_description_score(
            lost_report, found_report
        )

        location_score = cls.calculate_location_score(
            lost_report, found_report
        )

        date_score = cls.calculate_date_score(
            lost_report, found_report
        )

        total_score = (
            category_score
            + description_score
            + location_score
            + date_score
        )

        return {
            "category_score": category_score,
            "description_score": description_score,
            "location_score": location_score,
            "date_score": date_score,
            "total_score": round(total_score, 2),
        }

    @classmethod
    @transaction.atomic
    def generate_matches(cls, lost_report):

        if lost_report.report_type != "LOST":
            raise ValueError(
                "Matching can only be generated for LOST reports."
            )

        if lost_report.status != "APPROVED" or not lost_report.is_active:
            return []

        found_reports = Report.objects.filter(
            report_type="FOUND",
            status="APPROVED",
            is_active=True,
            category_id=lost_report.category_id,
        ).exclude(
            user_id=lost_report.user_id
        ).exclude(
            pk=lost_report.pk
        )

        matches = []

        for found_report in found_reports:

            scores = cls.calculate_total_score(
                lost_report,
                found_report
            )

            if scores["total_score"] < 30:
                continue

            match, created = ReportMatch.objects.update_or_create(
                lost_report=lost_report,
                found_report=found_report,
                defaults={
                    "matched_user": lost_report.user,
                    **scores,
                    "is_active": True,
                }
            )

            matches.append(match)

            # Notify only when a genuinely new match is created.
            if created:
                NotificationService.create_notification(
                    user=lost_report.user,
                    notification_type=Notification.NotificationType.NEW_MATCH,
                    title="New Item Match Found!",
                    message=(
                        f"A possible match was found for your lost item: "
                        f"{lost_report.title}."
                    ),
                    related_object_id=match.id,
                )

        return matches
