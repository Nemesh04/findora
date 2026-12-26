
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class NotificationConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):

        user = self.scope.get("user")

        # Authentication check
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        if not user.is_active:
            await self.close(code=4003)
            return

        self.user_id = user.id
        self.group_name = f"notifications_{self.user_id}"

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()

        await self.send_json({
            "type": "connection_established",
            "message": "Notification connection established."
        })

    async def disconnect(self, close_code):

        if hasattr(self, "group_name"):

            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )

    async def notification_created(self, event):

        await self.send_json({
            "type": "notification_created",
            "data": event["notification"]
        })
