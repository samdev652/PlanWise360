from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DiaryViewSet, GenerateAIPromptView

router = DefaultRouter()
router.register(r'', DiaryViewSet, basename='diary')

urlpatterns = [
    path('ai-prompt/', GenerateAIPromptView.as_view(), name='diary-ai-prompt'),
    path('', include(router.urls)),
]
