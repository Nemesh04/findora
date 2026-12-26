
from django.urls import path

from .views import (
    LocationListCreateAPIView,
    LocationDetailAPIView,
    SetDefaultLocationAPIView,
)

urlpatterns = [
    path("", LocationListCreateAPIView.as_view(), name="location-list-create"),

    path("<int:pk>/", LocationDetailAPIView.as_view(), name="location-detail"),

    path(
        "<int:pk>/set-default/",
        SetDefaultLocationAPIView.as_view(),
        name="location-set-default"
    ),
]
