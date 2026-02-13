"""
URL configuration for production mode.
Includes routes for serving the frontend SPA.
"""

from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .views import FrontendAppView, FrontendAssetView


urlpatterns = [
    # Admin
    path('admin/', admin.site.urls),
    
    # API routes
    path('api/', include('courses.urls')),
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Frontend assets (JS, CSS, images, etc.)
    re_path(r'^assets/(?P<path>.*)$', FrontendAssetView.as_view(), name='frontend-assets'),
    
    # Serve frontend for all other routes (SPA catch-all)
    # This must be last!
    re_path(r'^(?!api|admin|static).*$', FrontendAppView.as_view(), name='frontend'),
]

# Static files in production are handled by whitenoise
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
