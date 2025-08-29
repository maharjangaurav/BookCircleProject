from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from .models import Book, LibraryEntry
from .serializers import BookSerializer, LibraryEntrySerializer

# ---------------- Books ----------------
class BookListView(generics.ListCreateAPIView):
    """
    List all books or create a new book (writers only).
    """
    queryset = Book.objects.all().order_by('-created_at')
    serializer_class = BookSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != 'writer':
            raise PermissionDenied("Only writers can add books.")
        serializer.save(owner=user)


class BookDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a book.
    """
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]


# ---------------- Library ----------------
class LibraryListCreateView(generics.ListCreateAPIView):
    """
    List a user's library entries or add a new entry.
    """
    serializer_class = LibraryEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Each user only sees their own library
        return LibraryEntry.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LibraryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update, or delete a library entry.
    """
    serializer_class = LibraryEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Prevent users from accessing each other’s entries
        return LibraryEntry.objects.filter(user=self.request.user)
