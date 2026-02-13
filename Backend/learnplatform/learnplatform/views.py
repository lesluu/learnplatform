"""
Views for serving the frontend in production mode
"""

from django.conf import settings
from django.http import FileResponse, HttpResponse
from django.views.generic import View
import os


class FrontendAppView(View):
    """
    Serves the compiled frontend entry point (index.html).
    In production, this serves the React SPA.
    """

    def get(self, request, *args, **kwargs):
        try:
            # Check multiple possible locations
            possible_paths = [
                '/app/frontend_build/index.html',
                '/app/frontend_build/dist/index.html',
                os.path.join(settings.BASE_DIR, 'frontend_build', 'index.html'),
            ]
            
            for filepath in possible_paths:
                if os.path.exists(filepath):
                    print(f"[DEBUG] Serving frontend from: {filepath}")
                    return FileResponse(
                        open(filepath, 'rb'),
                        content_type='text/html'
                    )
            
            print(f"[ERROR] Frontend not found. Checked: {possible_paths}")
            return HttpResponse(
                "<h1>Frontend not built</h1><p>Run: docker-compose -f docker-compose.prod.yml up --build</p>",
                status=404
            )
        except Exception as e:
            print(f"[ERROR] Error serving frontend: {str(e)}")
            return HttpResponse(
                f"<h1>Error</h1><p>{str(e)}</p>",
                status=500
            )


class FrontendAssetView(View):
    """
    Serves static assets from the frontend build (JS, CSS, etc.)
    """

    def get(self, request, path):
        try:
            # Check multiple possible locations
            possible_paths = [
                f'/app/frontend_build/{path}',
                f'/app/frontend_build/dist/{path}',
                os.path.join(settings.BASE_DIR, 'frontend_build', path),
                os.path.join(settings.BASE_DIR, 'frontend_build', 'dist', path),
            ]
            
            for filepath in possible_paths:
                if os.path.exists(filepath):
                    print(f"[DEBUG] Serving asset from: {filepath}")
                    
                    # Determine content type
                    content_type = 'application/octet-stream'
                    if path.endswith('.js'):
                        content_type = 'application/javascript'
                    elif path.endswith('.css'):
                        content_type = 'text/css'
                    elif path.endswith('.html'):
                        content_type = 'text/html'
                    elif path.endswith('.png'):
                        content_type = 'image/png'
                    elif path.endswith('.jpg') or path.endswith('.jpeg'):
                        content_type = 'image/jpeg'
                    elif path.endswith('.svg'):
                        content_type = 'image/svg+xml'
                    elif path.endswith('.woff2'):
                        content_type = 'font/woff2'
                    elif path.endswith('.woff'):
                        content_type = 'font/woff'
                    
                    return FileResponse(
                        open(filepath, 'rb'),
                        content_type=content_type
                    )
            
            print(f"[ERROR] Asset not found: {path}")
            return HttpResponse(f"Asset not found: {path}", status=404)
        except Exception as e:
            print(f"[ERROR] Error serving asset {path}: {str(e)}")
            return HttpResponse(f"Error: {str(e)}", status=500)


# Simple function-based views as fallback
def frontend_view(request, path=''):
    """Simple function view for frontend"""
    view = FrontendAppView()
    return view.get(request)


def asset_view(request, path):
    """Simple function view for assets"""
    view = FrontendAssetView()
    return view.get(request, path)