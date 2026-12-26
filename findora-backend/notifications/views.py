
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from common.pagination import StandardResultsSetPagination

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(
            user=request.user
        ).order_by("-created_at", "-id")

        unread_count = notifications.filter(is_read=False).count()
        total_count = notifications.count()

        paginator = StandardResultsSetPagination()
        page = paginator.paginate_queryset(
            notifications, request, view=self
        )

        serializer = NotificationSerializer(page, many=True)

        return Response({
            "success": True,
            "message": "Notifications fetched successfully.",
            "total_notifications": total_count,
            "unread_count": unread_count,
            "count": paginator.page.paginator.count,
            "total_pages": paginator.page.paginator.num_pages,
            "current_page": paginator.page.number,
            "page_size": paginator.page_size,
            "next": paginator.get_next_link(),
            "previous": paginator.get_previous_link(),
            "data": serializer.data
        }, status=status.HTTP_200_OK)


class NotificationDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, request, pk):
        try:
            return Notification.objects.get(pk=pk, user=request.user)
        except Notification.DoesNotExist:
            return None

    def get(self, request, pk):
        notification = self.get_object(request, pk)

        if not notification:
            return Response({
                "success": False,
                "message": "Notification not found."
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            "success": True,
            "message": "Notification fetched successfully.",
            "data": NotificationSerializer(notification).data
        }, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        notification = self.get_object(request, pk)

        if not notification:
            return Response({
                "success": False,
                "message": "Notification not found."
            }, status=status.HTTP_404_NOT_FOUND)

        notification.delete()

        return Response({
            "success": True,
            "message": "Notification deleted successfully."
        }, status=status.HTTP_200_OK)


class MarkNotificationReadAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            notification = Notification.objects.get(
                pk=pk, user=request.user
            )
        except Notification.DoesNotExist:
            return Response({
                "success": False,
                "message": "Notification not found."
            }, status=status.HTTP_404_NOT_FOUND)

        notification.is_read = True
        notification.save(update_fields=["is_read"])

        return Response({
            "success": True,
            "message": "Notification marked as read."
        }, status=status.HTTP_200_OK)


class MarkAllNotificationsReadAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        updated_count = Notification.objects.filter(
            user=request.user,
            is_read=False
        ).update(is_read=True)

        return Response({
            "success": True,
            "message": "All notifications marked as read.",
            "updated_notifications": updated_count
        }, status=status.HTTP_200_OK)


class DeleteAllNotificationsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        deleted_count, _ = Notification.objects.filter(
            user=request.user
        ).delete()

        return Response({
            "success": True,
            "message": "All notifications deleted successfully.",
            "deleted_notifications": deleted_count
        }, status=status.HTTP_200_OK)
