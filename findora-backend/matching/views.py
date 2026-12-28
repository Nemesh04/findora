
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from reports.models import Report
from notifications.models import Notification
from notifications.services import NotificationService

from .models import ReportMatch
from .serializers import MatchingSerializer
from .services import MatchingService
from .permissions import IsMatchOwner


# ==========================================
# HELPERS
# ==========================================

def is_admin(user):
    return user.is_staff or user.role == "ADMIN"


def is_moderator(user):
    return user.is_staff or user.role in ["ADMIN", "MODERATOR"]


def get_user_name(user):
    return user.get_full_name() or user.username


def get_match_queryset():
    return ReportMatch.objects.select_related(
        "lost_report",
        "lost_report__user",
        "found_report",
        "found_report__user",
        "matched_user",
    )


def serialize_match(match, request):
    return MatchingSerializer(
        match,
        context={"request": request}
    ).data


# ==========================================
# GENERATE MATCHES
# ==========================================

class MatchingGenerateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, report_id):

        try:
            if is_admin(request.user):
                lost_report = Report.objects.get(
                    pk=report_id,
                    report_type="LOST",
                    is_active=True,
                )
            else:
                lost_report = Report.objects.get(
                    pk=report_id,
                    user=request.user,
                    report_type="LOST",
                    is_active=True,
                )

        except Report.DoesNotExist:
            return Response({
                "success": False,
                "message": (
                    "Active LOST report was not found "
                    "or you do not have permission."
                )
            }, status=status.HTTP_404_NOT_FOUND)

        if lost_report.status != "APPROVED":
            return Response({
                "success": False,
                "message": (
                    "Only approved LOST reports "
                    "can generate matches."
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            matches = MatchingService.generate_matches(
                lost_report
            )

        except ValueError as error:
            return Response({
                "success": False,
                "message": str(error)
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = MatchingSerializer(
            matches,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Matching results generated successfully.",
            "total_matches": len(matches),
            "data": serializer.data
        }, status=status.HTTP_200_OK)


# ==========================================
# MATCH LIST
# ==========================================

class MatchingListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        matches = ReportMatch.objects.filter(
            is_active=True,
            lost_report__is_active=True,
            found_report__is_active=True,
            lost_report__status="APPROVED",
            found_report__status="APPROVED",
        )

        if not is_moderator(user):
            matches = matches.filter(
                Q(matched_user=user)
                | Q(found_report__user=user)
            )

        matches = matches.select_related(
            "lost_report",
            "lost_report__user",
            "found_report",
            "found_report__user",
            "matched_user",
        ).order_by("-created_at")

        serializer = MatchingSerializer(
            matches,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Matching results fetched successfully.",
            "total_matches": len(serializer.data),
            "data": serializer.data
        }, status=status.HTTP_200_OK)


# ==========================================
# MATCH STATUS UPDATE
# ==========================================

class MatchingStatusAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsMatchOwner,
    ]

    def patch(self, request, pk):

        try:
            match = get_match_queryset().get(
                pk=pk,
                is_active=True,
            )

        except ReportMatch.DoesNotExist:
            return Response({
                "success": False,
                "message": "Matching record not found."
            }, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(
            request,
            match
        )

        new_status = request.data.get("status")

        if new_status not in ["ACCEPTED", "REJECTED"]:
            return Response({
                "success": False,
                "message": (
                    "Status must be ACCEPTED or REJECTED."
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        if match.status != "PENDING":
            return Response({
                "success": False,
                "message": (
                    "This match has already been processed."
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        found_user = match.found_report.user

        if not found_user or not found_user.is_active:
            return Response({
                "success": False,
                "message": "Found report owner is unavailable."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            with transaction.atomic():

                match.status = new_status

                match.save(
                    update_fields=[
                        "status",
                        "updated_at"
                    ]
                )

                if new_status == "ACCEPTED":

                    notification_type = (
                        Notification.NotificationType.MATCH_ACCEPTED
                    )

                    title = "Match Accepted"

                    message = (
                        f"The possible match for your found item "
                        f"'{match.found_report.title}' has been accepted."
                    )

                else:

                    notification_type = (
                        Notification.NotificationType.MATCH_REJECTED
                    )

                    title = "Match Rejected"

                    message = (
                        f"The possible match for your found item "
                        f"'{match.found_report.title}' has been rejected."
                    )

                notification = (
                    NotificationService.create_notification(
                        user=found_user,
                        notification_type=notification_type,
                        title=title,
                        message=message,
                        related_object_id=match.id,
                    )
                )

                if notification is None:
                    raise ValueError(
                        "Notification could not be created."
                    )

        except ValueError as error:
            return Response({
                "success": False,
                "message": str(error),
                "notification_created": False,
            }, status=status.HTTP_400_BAD_REQUEST)

        except Exception:
            return Response({
                "success": False,
                "message": (
                    "Unable to update match "
                    "and create notification."
                ),
                "notification_created": False,
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "success": True,
            "message": (
                f"Match {new_status.lower()} successfully."
            ),
            "notification_created": True,
            "notification_recipient": found_user.email,
            "data": serialize_match(match, request)
        }, status=status.HTTP_200_OK)


# ==========================================
# HANDOVER CONFIRMATION
# ==========================================

class HandoverConfirmAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        try:
            with transaction.atomic():

                match = ReportMatch.objects.select_for_update().select_related(
                    "lost_report",
                    "lost_report__user",
                    "found_report",
                    "found_report__user",
                ).get(
                    pk=pk,
                    is_active=True,
                )

                user = request.user

                # ----------------------------------
                # CHECK MATCH STATUS
                # ----------------------------------

                if match.status != "ACCEPTED":
                    return Response({
                        "success": False,
                        "message": (
                            "Only accepted matches "
                            "can be confirmed."
                        )
                    }, status=status.HTTP_400_BAD_REQUEST)

                if match.handover_status == "COMPLETED":
                    return Response({
                        "success": False,
                        "message": "Handover is already completed."
                    }, status=status.HTTP_400_BAD_REQUEST)

                lost_user_id = match.lost_report.user_id
                found_user_id = match.found_report.user_id

                # A single account cannot independently confirm
                # both sides of the same handover.
                if lost_user_id == found_user_id:
                    return Response({
                        "success": False,
                        "message": (
                            "Handover confirmation requires "
                            "two different participants."
                        )
                    }, status=status.HTTP_400_BAD_REQUEST)

                now = timezone.now()

                other_user = None
                confirmation_message = ""

                # ----------------------------------
                # FOUND USER CONFIRMATION
                # ----------------------------------

                if found_user_id == user.id:

                    if match.found_confirmed:
                        return Response({
                            "success": False,
                            "message": (
                                "You have already confirmed "
                                "the handover."
                            )
                        }, status=status.HTTP_400_BAD_REQUEST)

                    match.found_confirmed = True
                    match.found_confirmed_at = now

                    other_user = match.lost_report.user

                    confirmation_message = (
                        f"{get_user_name(user)} has confirmed that "
                        "the item has been handed over."
                    )

                # ----------------------------------
                # LOST USER CONFIRMATION
                # ----------------------------------

                elif lost_user_id == user.id:

                    if match.lost_confirmed:
                        return Response({
                            "success": False,
                            "message": (
                                "You have already confirmed "
                                "receiving the item."
                            )
                        }, status=status.HTTP_400_BAD_REQUEST)

                    match.lost_confirmed = True
                    match.lost_confirmed_at = now

                    other_user = match.found_report.user

                    confirmation_message = (
                        f"{get_user_name(user)} has confirmed "
                        "receiving the lost item."
                    )

                else:

                    return Response({
                        "success": False,
                        "message": (
                            "You are not a participant "
                            "in this match."
                        )
                    }, status=status.HTTP_403_FORBIDDEN)

                # ----------------------------------
                # BOTH PARTICIPANTS CONFIRMED
                # ----------------------------------

                if match.found_confirmed and match.lost_confirmed:

                    match.handover_status = "COMPLETED"
                    match.handover_completed_at = now

                    # Resolve Lost Report.
                    match.lost_report.status = "RESOLVED"

                    match.lost_report.save(
                        update_fields=[
                            "status",
                            "updated_at"
                        ]
                    )

                    # Resolve Found Report.
                    match.found_report.status = "RESOLVED"

                    match.found_report.save(
                        update_fields=[
                            "status",
                            "updated_at"
                        ]
                    )

                    completion_message = (
                        f"The handover for "
                        f"'{match.lost_report.title}' "
                        "has been confirmed by both participants. "
                        "The report is now resolved."
                    )

                # ----------------------------------
                # ONLY FOUND USER CONFIRMED
                # ----------------------------------

                elif match.found_confirmed:

                    match.handover_status = (
                        "WAITING_FOR_LOST_USER"
                    )

                # ----------------------------------
                # ONLY LOST USER CONFIRMED
                # ----------------------------------

                elif match.lost_confirmed:

                    match.handover_status = (
                        "WAITING_FOR_FOUND_USER"
                    )

                # ----------------------------------
                # SAVE MATCH
                # ----------------------------------

                match.save()

                # ----------------------------------
                # COMPLETION NOTIFICATIONS
                # ----------------------------------

                if match.handover_status == "COMPLETED":

                    participants = [
                        match.lost_report.user,
                        match.found_report.user,
                    ]

                    for participant in participants:

                        if participant and participant.is_active:

                            notification = (
                                NotificationService.create_notification(
                                    user=participant,
                                    notification_type=(
                                        Notification.NotificationType.SYSTEM
                                    ),
                                    title="Item Recovery Completed",
                                    message=completion_message,
                                    related_object_id=match.id,
                                )
                            )

                            if notification is None:
                                raise ValueError(
                                    "Completion notification could not be created."
                                )

                # ----------------------------------
                # FIRST CONFIRMATION NOTIFICATION
                # ----------------------------------

                else:

                    if other_user and other_user.is_active:

                        notification = (
                            NotificationService.create_notification(
                                user=other_user,
                                notification_type=(
                                    Notification.NotificationType.SYSTEM
                                ),
                                title="Handover Confirmation Update",
                                message=confirmation_message,
                                related_object_id=match.id,
                            )
                        )

                        if notification is None:
                            raise ValueError(
                                "Handover notification could not be created."
                            )

        except ReportMatch.DoesNotExist:
            return Response({
                "success": False,
                "message": "Matching record not found."
            }, status=status.HTTP_404_NOT_FOUND)

        except ValueError as error:
            return Response({
                "success": False,
                "message": str(error),
            }, status=status.HTTP_400_BAD_REQUEST)

        except Exception:
            return Response({
                "success": False,
                "message": (
                    "Unable to process handover confirmation."
                )
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({
            "success": True,
            "message": (
                "Handover completed successfully."
                if match.handover_status == "COMPLETED"
                else "Your confirmation has been saved."
            ),
            "data": serialize_match(match, request),
        }, status=status.HTTP_200_OK)


# ==========================================
# HANDOVER DETAIL
# ==========================================

class HandoverDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        try:
            match = get_match_queryset().get(
                pk=pk,
                is_active=True,
            )

        except ReportMatch.DoesNotExist:
            return Response({
                "success": False,
                "message": "Match not found."
            }, status=status.HTTP_404_NOT_FOUND)

        is_participant = (
            match.lost_report.user_id == request.user.id
            or match.found_report.user_id == request.user.id
        )

        if not is_participant and not is_moderator(request.user):
            return Response({
                "success": False,
                "message": (
                    "You do not have permission "
                    "to access this match."
                )
            }, status=status.HTTP_403_FORBIDDEN)

        return Response({
            "success": True,
            "message": "Handover details fetched successfully.",
            "data": serialize_match(match, request),
        }, status=status.HTTP_200_OK)


# ==========================================
# ADMIN HANDOVER MONITORING
# ==========================================

class AdminHandoverListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not is_moderator(request.user):
            return Response({
                "success": False,
                "message": (
                    "You do not have permission "
                    "to view handover monitoring."
                )
            }, status=status.HTTP_403_FORBIDDEN)

        matches = ReportMatch.objects.filter(
            is_active=True,
            status="ACCEPTED",
        ).select_related(
            "lost_report",
            "lost_report__user",
            "found_report",
            "found_report__user",
            "matched_user",
        ).order_by("-updated_at")

        serializer = MatchingSerializer(
            matches,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": (
                "Handover monitoring data fetched successfully."
            ),
            "total_matches": len(serializer.data),
            "data": serializer.data,
        }, status=status.HTTP_200_OK)
