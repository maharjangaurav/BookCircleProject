from rest_framework import serializers
from .models import Book, LibraryEntry


class BookSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source="owner.username")

    class Meta:
        model = Book
        fields = [
            'id', 'title', 'author', 'description', 'published_date',
            'created_at', 'updated_at', 'owner'
        ]
        read_only_fields = ['created_at', 'updated_at', 'owner']


class LibraryEntrySerializer(serializers.ModelSerializer):
    # Allow posting book ID, but also show full book details when fetching
    book = serializers.PrimaryKeyRelatedField(
        queryset=Book.objects.all()
    )
    book_detail = BookSerializer(source="book", read_only=True)

    user = serializers.ReadOnlyField(source="user.username")

    class Meta:
        model = LibraryEntry
        fields = ['id', 'user', 'book', 'book_detail', 'status', 'created_at']
        read_only_fields = ['created_at', 'user']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
