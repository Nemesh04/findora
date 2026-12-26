
from django.db import transaction
from django.db.models import Q
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Report, ReportImage
from .serializers import ReportSerializer
from .permissions import IsReportOwnerOrModerator

from common.media_utils import validate_uploaded_image

from notifications.models import Notification
from notifications.services import NotificationService


def get_image_validation_errors(uploaded_images):
    """
    Validate all uploaded report images before saving.
    """

    errors = []

    for image in uploaded_images:
        try:
            validate_uploaded_image(image)

        except DjangoValidationError as error:
            errors.append({
                "image": image.name,
                "errors": error.messages
            })

    return errors


class ReportListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        reports = Report.objects.filter(
            is_active=True
        ).select_related(
            "user", "category"
        ).prefetch_related("images")

        if not (
            user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        ):
            reports = reports.filter(
                Q(status="APPROVED") | Q(user=user)
            )

        report_type = request.query_params.get("type")
        city = request.query_params.get("city")
        category_id = request.query_params.get("category")

        if report_type in ["LOST", "FOUND"]:
            reports = reports.filter(report_type=report_type)

        if city:
            reports = reports.filter(city__icontains=city)

        if category_id:
            reports = reports.filter(category_id=category_id)

        serializer = ReportSerializer(reports, many=True)

        return Response({
            "success": True,
            "message": "Reports fetched successfully.",
            "data": serializer.data
        })

    def post(self, request):

        uploaded_images = request.FILES.getlist("images")

        image_errors = get_image_validation_errors(
            uploaded_images
        )

        if image_errors:
            return Response({
                "success": False,
                "message": "Image validation failed.",
                "errors": {
                    "images": image_errors
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = ReportSerializer(data=request.data)

        if serializer.is_valid():

            with transaction.atomic():

                report = serializer.save(user=request.user)

                for uploaded_image in uploaded_images:
                    ReportImage.objects.create(
                        report=report,
                        image=uploaded_image
                    )

            report = Report.objects.prefetch_related(
                "images"
            ).get(pk=report.pk)

            return Response({
                "success": True,
                "message": "Report submitted successfully. Waiting for review.",
                "data": ReportSerializer(report).data
            }, status=status.HTTP_201_CREATED)

        return Response({
            "success": False,
            "message": "Report creation failed.",
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class ReportDetailAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsReportOwnerOrModerator
    ]

    def get_object(self, pk):

        try:
            return Report.objects.select_related(
                "user", "category"
            ).prefetch_related("images").get(
                pk=pk,
                is_active=True
            )

        except Report.DoesNotExist:
            return None

    def get(self, request, pk):

        report = self.get_object(pk)

        if not report:
            return Response({
                "success": False,
                "message": "Report not found."
            }, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, report)

        serializer = ReportSerializer(report)

        return Response({
            "success": True,
            "data": serializer.data
        })

    def put(self, request, pk):
        return self.update_report(request, pk, partial=False)

    def patch(self, request, pk):
        return self.update_report(request, pk, partial=True)

    def update_report(self, request, pk, partial=False):

        report = self.get_object(pk)

        if not report:
            return Response({
                "success": False,
                "message": "Report not found."
            }, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, report)

        uploaded_images = request.FILES.getlist("images")

        image_errors = get_image_validation_errors(
            uploaded_images
        )

        if image_errors:
            return Response({
                "success": False,
                "message": "Image validation failed.",
                "errors": {
                    "images": image_errors
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = ReportSerializer(
            report,
            data=request.data,
            partial=partial
        )

        if serializer.is_valid():

            with transaction.atomic():

                serializer.save()

                for uploaded_image in uploaded_images:
                    ReportImage.objects.create(
                        report=report,
                        image=uploaded_image
                    )

            report.refresh_from_db()

            return Response({
                "success": True,
                "message": "Report updated successfully.",
                "data": ReportSerializer(report).data
            })

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):

        report = self.get_object(pk)

        if not report:
            return Response({
                "success": False,
                "message": "Report not found."
            }, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, report)

        report.is_active = False

        report.save(
            update_fields=["is_active", "updated_at"]
        )

        return Response({
            "success": True,
            "message": "Report deactivated successfully."
        })


# ==========================================
# REPORT MODERATION + AUTOMATIC NOTIFICATION
# ==========================================

class ReportModerationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        user = request.user

        # Permission check
        if not (
            user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        ):
            return Response({
                "success": False,
                "message": "You do not have permission to moderate reports."
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            report = Report.objects.select_related(
                "user", "category"
            ).get(
                pk=pk,
                is_active=True
            )

        except Report.DoesNotExist:

            return Response({
                "success": False,
                "message": "Report not found."
            }, status=status.HTTP_404_NOT_FOUND)

        # Allowed status values
        new_status = request.data.get("status")

        allowed_statuses = [
            "APPROVED",
            "REJECTED",
            "RESOLVED"
        ]

        if new_status not in allowed_statuses:

            return Response({
                "success": False,
                "message": (
                    "Status must be APPROVED, REJECTED or RESOLVED."
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        old_status = report.status

        rejection_reason = request.data.get(
            "rejection_reason", ""
        )

        # Update report and notification atomically.
        with transaction.atomic():

            report.status = new_status

            if new_status == "REJECTED":
                report.rejection_reason = rejection_reason
            else:
                report.rejection_reason = ""

            report.save()

            # Create notification only when status changes.
            if old_status != new_status:

                notification_config = {
                    "APPROVED": {
                        "type": Notification.NotificationType.REPORT_APPROVED,
                        "title": "Report Approved",
                        "message": (
                            f"Your report '{report.title}' "
                            f"has been approved successfully."
                        )
                    },

                    "REJECTED": {
                        "type": Notification.NotificationType.REPORT_REJECTED,
                        "title": "Report Rejected",
                        "message": (
                            f"Your report '{report.title}' "
                            f"has been rejected."
                        )
                    },

                    "RESOLVED": {
                        "type": Notification.NotificationType.REPORT_RESOLVED,
                        "title": "Report Resolved",
                        "message": (
                            f"Your report '{report.title}' "
                            f"has been marked as resolved."
                        )
                    }
                }

                notification_data = notification_config[
                    new_status
                ]

                notification_message = notification_data["message"]

                if new_status == "REJECTED" and rejection_reason:
                    notification_message += (
                        f" Reason: {rejection_reason}"
                    )

                NotificationService.create_notification(
                    user=report.user,
                    notification_type=notification_data["type"],
                    title=notification_data["title"],
                    message=notification_message,
                    related_object_id=report.id
                )

        report.refresh_from_db()

        return Response({
            "success": True,
            "message": f"Report {new_status.lower()} successfully.",
            "notification_created": old_status != new_status,
            "data": ReportSerializer(report).data
        }, status=status.HTTP_200_OK)
