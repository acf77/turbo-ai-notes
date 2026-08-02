from django.db.models import Count
from rest_framework import generics, status
from rest_framework.response import Response

from .models import Category, Note
from .serializers import CategorySerializer, NoteSerializer


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return (
            Category.objects.filter(user=self.request.user)
            .annotate(note_count=Count("notes"))
            .order_by("id")
        )


class NoteListCreateView(generics.ListCreateAPIView):
    serializer_class = NoteSerializer

    def get_queryset(self):
        qs = Note.objects.filter(user=self.request.user).select_related("category")
        category_id = self.request.query_params.get("category")
        if category_id:
            qs = qs.filter(category_id=category_id)
        return qs

    def create(self, request, *args, **kwargs):
        category_id = request.data.get("category_id")
        if category_id:
            category = Category.objects.filter(user=request.user, pk=category_id).first()
        else:
            category = Category.objects.filter(user=request.user).order_by("id").first()

        if category is None:
            return Response(
                {"detail": "No categories available for this user."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        note = Note.objects.create(
            user=request.user,
            category=category,
            title=request.data.get("title", ""),
            content=request.data.get("content", ""),
        )
        serializer = self.get_serializer(note)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class NoteDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = NoteSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return Note.objects.filter(user=self.request.user).select_related("category")
