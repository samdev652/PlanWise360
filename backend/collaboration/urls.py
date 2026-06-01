from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WorkspaceViewSet, SharedTaskViewSet, WorkspaceActivityViewSet

router = DefaultRouter()
router.register(r'workspaces', WorkspaceViewSet, basename='workspace')
router.register(r'shared-tasks', SharedTaskViewSet, basename='shared-task')
router.register(r'activities', WorkspaceActivityViewSet, basename='activity')

urlpatterns = [
    path('', include(router.urls)),
]
