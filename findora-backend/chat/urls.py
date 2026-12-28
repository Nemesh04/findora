
from django.urls import path

from .views import (
    ConversationListCreateAPIView,
    ConversationDetailAPIView,
    MessageListCreateAPIView,
    MarkMessagesReadAPIView,
)

urlpatterns = [

    # Conversation APIs
    path(
        "",
        ConversationListCreateAPIView.as_view(),
        name="conversation-list-create"
    ),

    path(
        "<int:pk>/",
        ConversationDetailAPIView.as_view(),
        name="conversation-detail"
    ),

    # Message APIs
    path(
        "<int:conversation_id>/messages/",
        MessageListCreateAPIView.as_view(),
        name="message-list-create"
    ),

    # Read Messages API
    path(
        "<int:conversation_id>/read/",
        MarkMessagesReadAPIView.as_view(),
        name="mark-messages-read"
    ),

]
