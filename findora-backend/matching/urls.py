
from django.urls import path

from .views import (
    MatchingGenerateAPIView,
    MatchingListAPIView,
    MatchingStatusAPIView,
    HandoverConfirmAPIView,
    HandoverDetailAPIView,
    AdminHandoverListAPIView,
)

urlpatterns = [
    path(
        "",
        MatchingListAPIView.as_view(),
        name="matching-list"
    ),

    path(
        "generate/<int:report_id>/",
        MatchingGenerateAPIView.as_view(),
        name="matching-generate"
    ),

    path(
        "status/<int:pk>/",
        MatchingStatusAPIView.as_view(),
        name="matching-status"
    ),

    path(
        "handover/<int:pk>/",
        HandoverDetailAPIView.as_view(),
        name="handover-detail"
    ),

    path(
        "handover/<int:pk>/confirm/",
        HandoverConfirmAPIView.as_view(),
        name="handover-confirm"
    ),

    path(
        "admin/handover/",
        AdminHandoverListAPIView.as_view(),
        name="admin-handover-list"
    ),
]
