from rest_framework import serializers

from .models import Category, Note


class CategoryBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "color", "created_at")
        read_only_fields = fields


class CategorySerializer(CategoryBriefSerializer):
    note_count = serializers.IntegerField(read_only=True)

    class Meta(CategoryBriefSerializer.Meta):
        fields = (*CategoryBriefSerializer.Meta.fields, "note_count")
        read_only_fields = fields


class NoteSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        source="category",
        queryset=Category.objects.none(),
    )
    category = CategoryBriefSerializer(read_only=True)

    class Meta:
        model = Note
        fields = (
            "id",
            "title",
            "content",
            "category",
            "category_id",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "category", "created_at", "updated_at")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            self.fields["category_id"].queryset = Category.objects.filter(user=request.user)

    def validate_category_id(self, category: Category) -> Category:
        request = self.context.get("request")
        if request and category.user_id != request.user.id:
            raise serializers.ValidationError("Invalid category.")
        return category
