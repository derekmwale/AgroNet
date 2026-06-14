import json
from datetime import datetime
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Message
from agronet_auth.models import User


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        """Called when a WebSocket connection is established."""
        self.room_id = self.scope['url_route']['kwargs']['room_id']
        self.room_group_name = f'chat_{self.room_id}'
        
        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        # Send join notification
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': f'A user joined room {self.room_id}',
                'sender': 'system',
                'timestamp': datetime.now().isoformat(),
            }
        )

    async def disconnect(self, close_code):
        """Called when a WebSocket connection is closed."""
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        
        # Send leave notification
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': f'A user left room {self.room_id}',
                'sender': 'system',
                'timestamp': datetime.now().isoformat(),
            }
        )

    async def receive(self, text_data):
        """Called when data is received from the WebSocket."""
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return
        
        message_text = data.get('message', '').strip()
        sender = data.get('sender', 'anonymous')
        
        if not message_text:
            return
        
        # Optionally save to database
        # await self.save_message(sender, self.room_id, message_text)
        
        # Send message to room group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': message_text,
                'sender': sender,
                'timestamp': datetime.now().isoformat(),
            }
        )

    async def chat_message(self, event):
        """Called when a message event is received from the room group."""
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': event.get('type', 'chat_message'),
            'message': event['message'],
            'sender': event['sender'],
            'timestamp': event.get('timestamp'),
        }))

    @database_sync_to_async
    def save_message(self, sender, room_id, content):
        """Save message to database (optional)."""
        try:
            sender_user = User.objects.get(email=sender)
            # Assuming room_id is user_id or similar
            receiver_user = User.objects.get(pk=room_id)
            Message.objects.create(
                sender=sender_user,
                receiver=receiver_user,
                content=content
            )
        except User.DoesNotExist:
            pass
