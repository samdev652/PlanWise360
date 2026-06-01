import json
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Reminder
from .serializers import ReminderSerializer
from utils.gemini_client import gemini_prompt
from notifications.models import NotificationType
from notifications.services import create_notification

class ReminderViewSet(viewsets.ModelViewSet):
    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Reminder.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        reminder = serializer.save(user=self.request.user)
        create_notification(
            recipient=self.request.user,
            title="Reminder saved",
            body=f"Reminder '{reminder.title}' is scheduled for {reminder.remind_at}.",
            notification_type=NotificationType.REMINDER,
            action_url="/notifications",
        )

    @action(detail=False, methods=['get'])
    def pending(self, request):
        """Get pending in-app reminders"""
        now = timezone.now()
        reminders = self.get_queryset().filter(is_sent=False, remind_at__lte=now)
        serializer = self.get_serializer(reminders, many=True)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=['post'], url_path='ai-suggest')
    def ai_suggest(self, request):
        """Use Gemini to suggest 3 optimal reminder times"""
        title = request.data.get('title', 'Unknown Task')
        due_datetime = request.data.get('due_datetime', 'No deadline')
        priority = request.data.get('priority', 'Normal')
        
        profession = request.user.get_profession_display_name()
        
        prompt = f"""You are a productivity assistant for a {profession}. 
A user has a task: '{title}' due on {due_datetime} with priority {priority}. 
Suggest 3 optimal reminder times BEFORE the due date. 
Consider the {profession}'s typical daily schedule and ensure the reminder leaves enough time to complete the task.
Return ONLY a valid JSON array of 3 objects, each strictly matching this schema:
[{{ "label": "short description", "remind_at": "ISO 8601 datetime", "reason": "one sentence explanation" }}]
Do not include markdown blocks, just the raw JSON.
"""

        try:
            response_text = gemini_prompt(prompt, model_name="gemini-2.5-flash")
            # Strip potential markdown formatting if Gemini included it despite instructions
            if response_text.startswith('```json'):
                response_text = response_text[7:-3]
            elif response_text.startswith('```'):
                response_text = response_text[3:-3]
                
            suggestions = json.loads(response_text.strip())
            return Response({"status": "success", "data": suggestions})
        except Exception as e:
            # Graceful fallback if Gemini fails or JSON parsing fails
            return Response({
                "status": "error", 
                "message": "AI unavailable, set time manually.",
                "details": str(e)
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})
        
    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data}, status=status.HTTP_201_CREATED)
