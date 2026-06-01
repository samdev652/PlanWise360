from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from datetime import timedelta
import json
from .models import Event, AISuggestionLog
from .serializers import EventSerializer
from utils.gemini_client import gemini_prompt
from django.conf import settings

class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['event_type', 'is_all_day']

    def get_queryset(self):
        queryset = Event.objects.filter(user=self.request.user)
        
        # Filter by start and end date (e.g. for calendar views: month, week, day)
        start = self.request.query_params.get('start')
        end = self.request.query_params.get('end')
        
        if start:
            queryset = queryset.filter(start_datetime__gte=start)
        if end:
            queryset = queryset.filter(end_datetime__lte=end)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """Get events in the next 7 days"""
        now = timezone.now()
        next_week = now + timedelta(days=7)
        events = self.get_queryset().filter(
            start_datetime__gte=now,
            start_datetime__lte=next_week
        ).order_by('start_datetime')
        
        serializer = self.get_serializer(events, many=True)
        return Response({
            "status": "success",
            "data": serializer.data,
            "count": events.count()
        })

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})
        
    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='ai-suggest-slot')
    def ai_suggest_slot(self, request):
        user = request.user
        task_title = request.data.get('task_title')
        duration = request.data.get('estimated_duration')
        priority = request.data.get('priority', 'Medium')
        category = request.data.get('category', 'Other')

        if not task_title or not duration:
            return Response({"error": "task_title and estimated_duration are required."}, status=status.HTTP_400_BAD_REQUEST)

        now = timezone.now()
        two_weeks = now + timedelta(days=14)
        
        events = Event.objects.filter(
            user=user,
            start_datetime__gte=now,
            end_datetime__lte=two_weeks
        ).order_by('start_datetime')
        
        free_blocks = []
        current = now
        
        for event in events:
            if current < event.start_datetime:
                # Add gap between current time and event start if it's not during midnight-6am completely
                free_blocks.append({
                    "start": current.isoformat(),
                    "end": event.start_datetime.isoformat()
                })
            current = max(current, event.end_datetime)
            
        if current < two_weeks:
            free_blocks.append({
                "start": current.isoformat(),
                "end": two_weeks.isoformat()
            })
            
        free_blocks_json = json.dumps(free_blocks)
        profession = user.get_profession_display_name()
        
        prompt = f"""You are a scheduling assistant for a {profession}.
The user wants to schedule: '{task_title}' 
(estimated {duration} minutes, priority: {priority}).
Their free time blocks over the next 14 days are:
{free_blocks_json}
Their profession is: {profession}.
Suggest the TOP 3 best time slots avoiding midnight–6am. Consider:
- High-priority tasks → schedule in morning
- Profession work patterns (e.g., farmers work early, freelancers are flexible)
Return ONLY a JSON array of 3 objects formatted exactly like this, nothing else:
[
  {{ "slot_start": "ISO 8601 string", "slot_end": "ISO 8601 string", "label": "human readable", "reason": "one sentence" }}
]"""

        try:
            response_text = gemini_prompt(prompt, model_name="gemini-2.5-pro")
            if response_text.startswith('```json'):
                response_text = response_text[7:-3].strip()
            elif response_text.startswith('```'):
                response_text = response_text[3:-3].strip()

            slots = json.loads(response_text)

            AISuggestionLog.objects.create(
                user=user,
                task_title=task_title,
                prompt_sent=prompt,
                response_received=response_text
            )

            reminder = getattr(settings, 'REMINDER_NOTICE', 'We will send reminders about your activities to help you stay on track.')
            return Response({"status": "success", "data": slots, "reminder": reminder}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": "Failed to generate suggestions", "details": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
