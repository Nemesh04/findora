
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Category
from .serializers import CategorySerializer
from .permissions import IsAdminOrModeratorOrReadOnly


class CategoryListCreateAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminOrModeratorOrReadOnly
    ]

    # GET: Fetch Categories
    def get(self, request):

        user_role = str(
            getattr(request.user, "role", "") or ""
        ).upper()

        if user_role in ["ADMIN", "MODERATOR"]:
            categories = Category.objects.all().order_by("-created_at")
        else:
            categories = Category.objects.filter(
                is_active=True
            ).order_by("-created_at")

        serializer = CategorySerializer(
            categories,
            many=True
        )

        return Response({
            "success": True,
            "message": "Categories fetched successfully.",
            "data": serializer.data
        })

    # POST: Create Category
    def post(self, request):

        serializer = CategorySerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save()

            return Response({
                "success": True,
                "message": "Category created successfully.",
                "data": serializer.data
            }, status=status.HTTP_201_CREATED)

        return Response({
            "success": False,
            "message": "Category creation failed.",
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class CategoryDetailAPIView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsAdminOrModeratorOrReadOnly
    ]

    def get_object(self, pk):
        try:
            return Category.objects.get(pk=pk)
        except Category.DoesNotExist:
            return None

    # GET: Category Details
    def get(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response({
                "success": False,
                "message": "Category not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = CategorySerializer(category)

        return Response({
            "success": True,
            "data": serializer.data
        })

    # PUT: Update Complete Category
    def put(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response({
                "success": False,
                "message": "Category not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = CategorySerializer(
            category,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "success": True,
                "message": "Category updated successfully.",
                "data": serializer.data
            })

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    # PATCH: Partial Update
    def patch(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response({
                "success": False,
                "message": "Category not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = CategorySerializer(
            category,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "success": True,
                "message": "Category updated successfully.",
                "data": serializer.data
            })

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    # DELETE: Soft Delete / Deactivate
    def delete(self, request, pk):

        category = self.get_object(pk)

        if not category:
            return Response({
                "success": False,
                "message": "Category not found."
            }, status=status.HTTP_404_NOT_FOUND)

        category.is_active = False
        category.save(update_fields=["is_active", "updated_at"])

        return Response({
            "success": True,
            "message": "Category deactivated successfully."
        })
