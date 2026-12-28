
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from django.db.models import Q

from .models import Conversation, Message


class ChatConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):

        self.conversation_id = self.scope["url_route"]["kwargs"][
            "conversation_id"
        ]

        self.user = self.scope["user"]

        if not self.user.is_authenticated:
            await self.close(code=4001)
            return

        self.conversation = await self.get_conversation()

        if not self.conversation:
            await self.close(code=4003)
            return

        self.room_group_name = f"chat_{self.conversation_id}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        await self.send_json({
            "type": "connection_established",
            "message": "Connected to Findora chat.",
            "conversation_id": self.conversation_id
        })

    async def disconnect(self, close_code):

        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive_json(self, content, **kwargs):

        message_content = content.get("content", "").strip()

        if not message_content:
            await self.send_json({
                "type": "error",
                "message": "Message cannot be empty."
            })
            return

        if len(message_content) > 5000:
            await self.send_json({
                "type": "error",
                "message": "Message cannot exceed 5000 characters."
            })
            return

        message_data = await self.save_message(message_content)

        if not message_data:
            await self.send_json({
                "type": "error",
                "message": "Unable to send message."
            })
            return

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message": message_data
            }
        )

    async def chat_message(self, event):

        await self.send_json({
            "type": "new_message",
            "data": event["message"]
        })

    # Real-time Seen event
    async def messages_read(self, event):

        await self.send_json({
            "type": "messages_read",
            "reader_id": event["reader_id"],
            "conversation_id": event["conversation_id"]
        })

    @database_sync_to_async
    def get_conversation(self):

        return Conversation.objects.filter(
            pk=self.conversation_id,
            is_active=True,
            match__status="ACCEPTED"
        ).filter(
            Q(participant_one_id=self.user.id) |
            Q(participant_two_id=self.user.id)
        ).select_related(
            "participant_one",
            "participant_two",
            "match"
        ).first()

    @database_sync_to_async
    def save_message(self, content):

        conversation = Conversation.objects.filter(
            pk=self.conversation_id,
            is_active=True,
            match__status="ACCEPTED"
        ).filter(
            Q(participant_one_id=self.user.id) |
            Q(participant_two_id=self.user.id)
        ).first()

        if not conversation:
            return None

        message = Message.objects.create(
            conversation=conversation,
            sender=self.user,
            content=content
        )

        conversation.save(update_fields=["updated_at"])

        return {
            "id": message.id,
            "conversation": conversation.id,
            "sender": self.user.id,
            "sender_name": (
                self.user.get_full_name() or self.user.email
            ),
            "content": message.content,
            "is_read": False,
            "created_at": message.created_at.isoformat()
        }
