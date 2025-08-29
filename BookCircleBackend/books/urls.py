# books/urls.py
from django.urls import path
from .views import BookListView, BookDetailView, LibraryListCreateView, LibraryDetailView

urlpatterns = [
    # ---------------- Books ----------------
    path('books/', BookListView.as_view(), name='book-list'),
    path('books/<int:pk>/', BookDetailView.as_view(), name='book-detail'),

    # ---------------- Library ----------------
    path('library/', LibraryListCreateView.as_view(), name='library-list'),
    path('library/<int:pk>/', LibraryDetailView.as_view(), name='library-detail'),
]
