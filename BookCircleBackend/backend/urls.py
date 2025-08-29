from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.http import JsonResponse

# Base welcome endpoint
def home(request):
    return JsonResponse({"message": "Welcome to BookCircle API"})

urlpatterns = [
    path("admin/", admin.site.urls),

    # JWT Authentication
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # Apps
    path("api/users/", include("users.urls")),   # user management (signup, profile, etc.)
    path("api/", include("books.urls")),   # books

    # Root
    path("", home),
]
