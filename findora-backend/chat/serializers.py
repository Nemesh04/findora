
from rest_framework import serializers

from .models import Conversation, Message


# ==========================================
# MESSAGE SERIALIZER
# ==========================================

class MessageSerializer(serializers.ModelSerializer):

    sender_name = serializers.SerializerMethodField()
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Message

        fields = [
            "id",
            "conversation",
            "sender",
            "sender_name",
            "is_mine",
            "content",
            "is_read",
            "created_at",
        ]

        # Content is intentionally NOT read-only.
        # It must be writable when sending a message.
        read_only_fields = [
            "id",
            "conversation",
            "sender",
            "sender_name",
            "is_mine",
            "is_read",
            "created_at",
        ]

    # ======================================
    # SENDER NAME
    # ======================================

    def get_sender_name(self, obj):

        return (
            obj.sender.get_full_name()
            or obj.sender.email
        )

    # ======================================
    # CURRENT USER MESSAGE CHECK
    # ======================================

    def get_is_mine(self, obj):

        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return False

        return obj.sender_id == request.user.id

    # ======================================
    # CONTENT VALIDATION
    # ======================================

    def validate_content(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Message cannot be empty."
            )

        if len(value) > 5000:
            raise serializers.ValidationError(
                "Message cannot exceed 5000 characters."
            )

        return value


# ==========================================
# CONVERSATION SERIALIZER
# ==========================================

class ConversationSerializer(serializers.ModelSerializer):

    participant_one_name = serializers.SerializerMethodField()
    participant_two_name = serializers.SerializerMethodField()
    other_participant = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation

        fields = [
            "id",
            "match",
            "participant_one",
            "participant_one_name",
            "participant_two",
            "participant_two_name",
            "other_participant",
            "last_message",
            "unread_count",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    # ======================================
    # PARTICIPANT ONE NAME
    # ======================================

    def get_participant_one_name(self, obj):

        return (
            obj.participant_one.get_full_name()
            or obj.participant_one.email
        )

    # ======================================
    # PARTICIPANT TWO NAME
    # ======================================

    def get_participant_two_name(self, obj):

        return (
            obj.participant_two.get_full_name()
            or obj.participant_two.email
        )

    # ======================================
    # OTHER PARTICIPANT
    # ======================================

    def get_other_participant(self, obj):

        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return None

        current_user_id = request.user.id

        if obj.participant_one_id == current_user_id:
            user = obj.participant_two

        elif obj.participant_two_id == current_user_id:
            user = obj.participant_one

        else:
            return None

        return {
            "id": user.id,
            "full_name": (
                user.get_full_name()
                or user.email
            ),
            "username": user.username,
            "email": user.email,
        }

    # ======================================
    # LAST MESSAGE
    # ======================================

    def get_last_message(self, obj):

        messages = getattr(
            obj,
            "latest_messages",
            None
        )

        if messages is not None:
            message = messages[0] if messages else None

        else:
            message = obj.messages.order_by(
                "-created_at",
                "-id"
            ).first()

        if not message:
            return None

        return MessageSerializer(
            message,
            context=self.context
        ).data

    # ======================================
    # UNREAD MESSAGE COUNT
    # ======================================

    def get_unread_count(self, obj):

        return getattr(
            obj,
            "unread_messages_count",
            0
        )
