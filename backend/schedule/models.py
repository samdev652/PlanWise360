import uuid
from django.db import models
from django.conf import settings
from tasks.models import Task

class EventType(models.TextChoices):
    APPOINTMENT = 'APPOINTMENT', 'Appointment'
    MEETING = 'MEETING', 'Meeting'
    TRAINING = 'TRAINING', 'Training'
    DEADLINE = 'DEADLINE', 'Deadline'
    PERSONAL = 'PERSONAL', 'Personal'
    OTHER = 'OTHER', 'Other'

class Event(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='events')
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    event_type = models.CharField(max_length=20, choices=EventType.choices, default=EventType.OTHER)
    
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    
    location = models.CharField(max_length=255, blank=True, null=True)
    is_all_day = models.BooleanField(default=False)
    color_code = models.CharField(max_length=20, default="#4f46e5")  # Default to indigo primary
    
    linked_task = models.ForeignKey(Task, on_delete=models.SET_NULL, null=True, blank=True, related_name='linked_events')
    reminder_minutes = models.IntegerField(default=0)  # 0 means no reminder
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['start_datetime']

    def __str__(self):
        return f"{self.title} ({self.start_datetime.strftime('%Y-%m-%d %H:%M')})"

class AISuggestionLog(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ai_suggestion_logs')
    task_title = models.CharField(max_length=255)
    prompt_sent = models.TextField()
    response_received = models.TextField()
    selected_slot = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"AI Suggestion for '{self.task_title}' to {self.user.username}"
