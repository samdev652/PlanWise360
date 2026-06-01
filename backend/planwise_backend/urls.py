"""planwise_backend URL Configuration."""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("users.urls")),
    path("api/v1/settings/", include("users.settings_urls")),
    path("api/v1/dashboard/", include("dashboard.urls")),
    path("api/v1/tasks/", include("tasks.urls")),
    path("api/v1/schedule/", include("schedule.urls")),
    path("api/v1/reminders/", include("reminders.urls")),
    path("api/v1/goals/", include("goals.urls")),
    path("api/v1/reports/", include("reports.urls")),
    path("api/v1/collaboration/", include("collaboration.urls")),
    path("api/v1/notifications/", include("notifications.urls")),
    path("api/v1/diary/", include("diary.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
