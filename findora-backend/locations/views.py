
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Location
from .serializers import LocationSerializer
from .permissions import IsLocationOwnerOrAdmin


class LocationListCreateAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        locations = Location.objects.filter(
            user=request.user
        )

        serializer = LocationSerializer(
            locations,
            many=True
        )

        return Response({
            "success": True,
            "message": "Locations fetched successfully.",
            "data": serializer.data
        })

    def post(self, request):

        serializer = LocationSerializer(
            data=request.data
        )

        if serializer.is_valid():

            location = serializer.save(user=request.user)

            return Response({
                "success": True,
                "message": "Location saved successfully.",
                "data": LocationSerializer(location).data
            }, status=status.HTTP_201_CREATED)

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class LocationDetailAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsLocationOwnerOrAdmin
    ]

    def get_object(self, request, pk):

        try:

            location = Location.objects.get(pk=pk)

            self.check_object_permissions(request, location)

            return location

        except Location.DoesNotExist:
            return None

    def get(self, request, pk):

        location = self.get_object(request, pk)

        if not location:
            return Response({
                "success": False,
                "message": "Location not found."
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            "success": True,
            "data": LocationSerializer(location).data
        })

    def put(self, request, pk):
        return self.update_location(request, pk, False)

    def patch(self, request, pk):
        return self.update_location(request, pk, True)

    def update_location(self, request, pk, partial):

        location = self.get_object(request, pk)

        if not location:
            return Response({
                "success": False,
                "message": "Location not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = LocationSerializer(
            location,
            data=request.data,
            partial=partial
        )

        if serializer.is_valid():

            updated_location = serializer.save()

            return Response({
                "success": True,
                "message": "Location updated successfully.",
                "data": LocationSerializer(updated_location).data
            })

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):

        location = self.get_object(request, pk)

        if not location:
            return Response({
                "success": False,
                "message": "Location not found."
            }, status=status.HTTP_404_NOT_FOUND)

        location.delete()

        return Response({
            "success": True,
            "message": "Location deleted successfully."
        })


class SetDefaultLocationAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        try:
            location = Location.objects.get(
                pk=pk,
                user=request.user
            )

        except Location.DoesNotExist:
            return Response({
                "success": False,
                "message": "Location not found."
            }, status=status.HTTP_404_NOT_FOUND)

        location.is_default = True
        location.save()

        return Response({
            "success": True,
            "message": "Default location updated successfully.",
            "data": LocationSerializer(location).data
        })
