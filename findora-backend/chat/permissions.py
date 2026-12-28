from rest_framework.permissions import BasePermission


class IsConversationParticipant(BasePermission):

    message = "You are not a participant of this conversation."

    def has_object_permission(self, request, view, obj):

        user = request.user

        return (
            obj.participant_one_id == user.id
            or obj.participant_two_id == user.id
            or user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        )


class IsMessageParticipant(BasePermission):

    message = "You cannot access this message."

    def has_object_permission(self, request, view, obj):

        user = request.user

        return (
            obj.conversation.participant_one_id == user.id
            or obj.conversation.participant_two_id == user.id
            or user.is_staff
            or user.role in ["ADMIN", "MODERATOR"]
        )