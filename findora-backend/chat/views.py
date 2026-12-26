
from django.db import IntegrityError, transaction
from django.db.models import Q, Count, Prefetch

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from matching.models import ReportMatch
from notifications.models import Notification
from notifications.services import NotificationService

from common.pagination import StandardResultsSetPagination

from .models import Conversation, Message
from .serializers import (
    ConversationSerializer,
    MessageSerializer,
)


# ==========================================
# CONVERSATION LIST & CREATE
# ==========================================

class ConversationListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # --------------------------------------
    # GET CONVERSATIONS
    # --------------------------------------

    def get(self, request):

        conversations = Conversation.objects.filter(
            Q(participant_one=request.user)
            | Q(participant_two=request.user),
            is_active=True,
            match__status="ACCEPTED"
        ).select_related(
            "match",
            "participant_one",
            "participant_two"
        ).prefetch_related(
            Prefetch(
                "messages",
                queryset=Message.objects.select_related(
                    "sender"
                ).order_by(
                    "-created_at",
                    "-id"
                ),
                to_attr="latest_messages"
            )
        ).annotate(
            unread_messages_count=Count(
                "messages",
                filter=(
                    Q(messages__is_read=False)
                    & ~Q(messages__sender=request.user)
                ),
                distinct=True
            )
        ).order_by(
            "-updated_at"
        )

        serializer = ConversationSerializer(
            conversations,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Conversations fetched successfully.",
            "total_conversations": conversations.count(),
            "data": serializer.data
        }, status=status.HTTP_200_OK)

    # --------------------------------------
    # CREATE CONVERSATION
    # --------------------------------------

    def post(self, request):

        match_id = request.data.get("match_id")

        if not match_id:
            return Response({
                "success": False,
                "message": "match_id is required."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:

            match = ReportMatch.objects.select_related(
                "lost_report__user",
                "found_report__user"
            ).get(
                pk=match_id,
                is_active=True
            )

        except ReportMatch.DoesNotExist:

            return Response({
                "success": False,
                "message": "Matching record not found."
            }, status=status.HTTP_404_NOT_FOUND)

        if match.status != "ACCEPTED":

            return Response({
                "success": False,
                "message": "Chat is available only for accepted matches."
            }, status=status.HTTP_400_BAD_REQUEST)

        lost_report = match.lost_report
        found_report = match.found_report

        lost_user = lost_report.user
        found_user = found_report.user

        if request.user.id not in [
            lost_user.id,
            found_user.id
        ]:

            return Response({
                "success": False,
                "message": "You are not a participant of this match."
            }, status=status.HTTP_403_FORBIDDEN)

        if not lost_report.is_active or not found_report.is_active:

            return Response({
                "success": False,
                "message": "One of the reports is no longer active."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:

            with transaction.atomic():

                conversation, created = Conversation.objects.get_or_create(
                    match=match,
                    defaults={
                        "participant_one": lost_user,
                        "participant_two": found_user
                    }
                )

        except IntegrityError:

            return Response({
                "success": False,
                "message": "Unable to create conversation."
            }, status=status.HTTP_400_BAD_REQUEST)

        if not conversation.is_active:

            return Response({
                "success": False,
                "message": "This conversation is inactive."
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = ConversationSerializer(
            conversation,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": (
                "Conversation created successfully."
                if created
                else "Conversation already exists."
            ),
            "created": created,
            "data": serializer.data
        }, status=(
            status.HTTP_201_CREATED
            if created
            else status.HTTP_200_OK
        ))


# ==========================================
# CONVERSATION DETAIL
# ==========================================

class ConversationDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        try:

            conversation = Conversation.objects.select_related(
                "match",
                "participant_one",
                "participant_two"
            ).prefetch_related(
                "messages"
            ).get(
                pk=pk,
                is_active=True,
                match__status="ACCEPTED"
            )

        except Conversation.DoesNotExist:

            return Response({
                "success": False,
                "message": "Conversation not found."
            }, status=status.HTTP_404_NOT_FOUND)

        if request.user.id not in [
            conversation.participant_one_id,
            conversation.participant_two_id
        ]:

            return Response({
                "success": False,
                "message": "You cannot access this conversation."
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = ConversationSerializer(
            conversation,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Conversation fetched successfully.",
            "data": serializer.data
        }, status=status.HTTP_200_OK)


# ==========================================
# MESSAGE HISTORY & SEND MESSAGE
# ==========================================

class MessageListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    # --------------------------------------
    # GET CONVERSATION
    # --------------------------------------

    def get_conversation(self, pk):

        try:

            return Conversation.objects.select_related(
                "match",
                "participant_one",
                "participant_two"
            ).get(
                pk=pk,
                is_active=True,
                match__status="ACCEPTED"
            )

        except Conversation.DoesNotExist:

            return None

    # --------------------------------------
    # MESSAGE HISTORY WITH PAGINATION
    # --------------------------------------

    def get(self, request, conversation_id):

        conversation = self.get_conversation(
            conversation_id
        )

        if not conversation:

            return Response({
                "success": False,
                "message": "Conversation not found or inactive."
            }, status=status.HTTP_404_NOT_FOUND)

        if request.user.id not in [
            conversation.participant_one_id,
            conversation.participant_two_id
        ]:

            return Response({
                "success": False,
                "message": "You cannot access this conversation."
            }, status=status.HTTP_403_FORBIDDEN)

        messages = Message.objects.filter(
            conversation=conversation
        ).select_related(
            "sender"
        ).order_by(
            "-created_at",
            "-id"
        )

        paginator = StandardResultsSetPagination()

        page = paginator.paginate_queryset(
            messages,
            request,
            view=self
        )

        serializer = MessageSerializer(
            page,
            many=True,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "Messages fetched successfully.",
            "count": paginator.page.paginator.count,
            "total_pages": paginator.page.paginator.num_pages,
            "current_page": paginator.page.number,
            "page_size": paginator.page_size,
            "next": paginator.get_next_link(),
            "previous": paginator.get_previous_link(),
            "data": serializer.data
        }, status=status.HTTP_200_OK)

    # --------------------------------------
    # SEND MESSAGE + NOTIFICATION + WEBSOCKET
    # --------------------------------------

    def post(self, request, conversation_id):

        conversation = self.get_conversation(
            conversation_id
        )

        if not conversation:

            return Response({
                "success": False,
                "message": "Conversation not found or inactive."
            }, status=status.HTTP_404_NOT_FOUND)

        if request.user.id not in [
            conversation.participant_one_id,
            conversation.participant_two_id
        ]:

            return Response({
                "success": False,
                "message": "You cannot send messages in this conversation."
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = MessageSerializer(
            data=request.data,
            context={"request": request}
        )

        if not serializer.is_valid():

            return Response({
                "success": False,
                "message": "Message validation failed.",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        # ----------------------------------
        # SAVE MESSAGE & CREATE NOTIFICATION
        # ----------------------------------

        with transaction.atomic():

            message = serializer.save(
                conversation=conversation,
                sender=request.user
            )

            conversation.save(
                update_fields=["updated_at"]
            )

            # Identify receiver.
            if request.user.id == conversation.participant_one_id:
                receiver = conversation.participant_two
            else:
                receiver = conversation.participant_one

            # Create notification.
            NotificationService.create_notification(
                user=receiver,
                notification_type=(
                    Notification.NotificationType.CHAT_MESSAGE
                ),
                title="New Chat Message",
                message=(
                    f"You have received a new message from "
                    f"{request.user.get_full_name() or request.user.email}."
                ),
                related_object_id=conversation.id,
            )

        # ----------------------------------
        # SERIALIZE MESSAGE
        # ----------------------------------

        message_data = MessageSerializer(
            message,
            context={"request": request}
        ).data

        # ----------------------------------
        # WEBSOCKET BROADCAST
        # ----------------------------------

        channel_layer = get_channel_layer()

        if channel_layer is not None:

            async_to_sync(channel_layer.group_send)(
                f"chat_{conversation.id}",
                {
                    "type": "chat_message",
                    "message": message_data
                }
            )

        return Response({
            "success": True,
            "message": "Message sent successfully.",
            "data": message_data
        }, status=status.HTTP_201_CREATED)


# ==========================================
# MARK MESSAGES AS READ
# ==========================================

class MarkMessagesReadAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, conversation_id):

        try:

            conversation = Conversation.objects.get(
                pk=conversation_id,
                is_active=True,
                match__status="ACCEPTED"
            )

        except Conversation.DoesNotExist:

            return Response({
                "success": False,
                "message": "Conversation not found or inactive."
            }, status=status.HTTP_404_NOT_FOUND)

        if request.user.id not in [
            conversation.participant_one_id,
            conversation.participant_two_id
        ]:

            return Response({
                "success": False,
                "message": "You cannot access this conversation."
            }, status=status.HTTP_403_FORBIDDEN)

        updated_count = Message.objects.filter(
            conversation=conversation,
            is_read=False
        ).exclude(
            sender=request.user
        ).update(is_read=True)

        # ----------------------------------
        # WEBSOCKET READ RECEIPT
        # ----------------------------------

        if updated_count > 0:

            channel_layer = get_channel_layer()

            if channel_layer is not None:

                async_to_sync(channel_layer.group_send)(
                    f"chat_{conversation.id}",
                    {
                        "type": "messages_read",
                        "reader_id": request.user.id,
                        "conversation_id": conversation.id,
                    }
                )

        return Response({
            "success": True,
            "message": "Messages marked as read.",
            "updated_messages": updated_count,
            "reader_id": request.user.id,
        }, status=status.HTTP_200_OK)
