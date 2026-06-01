import uuid
from django.db import models
from django.conf import settings
from tasks.models import Task
from schedule.models import Event

class DeliveryMethod(models.TextChoices):
    IN_APP = 'IN_APP', 'In-App'
    EMAIL = 'EMAIL', 'Email'
    BOTH = 'BOTH', 'Both'

class Reminder(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reminders')
    
    linked_task = models.ForeignKey(Task, on_delete=models.CASCADE, null=True, blank=True, related_name='reminders')
    linked_event = models.ForeignKey(Event, on_delete=models.CASCADE, null=True, blank=True, related_name='reminders')
    
    title = models.CharField(max_length=255)
    message = models.TextField(blank=True, null=True)
    
    remind_at = models.DateTimeField()
    is_sent = models.BooleanField(default=False)
    delivery_method = models.CharField(max_length=20, choices=DeliveryMethod.choices, default=DeliveryMethod.IN_APP)
    is_ai_suggested = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['remind_at']

    def __str__(self):
        return f"{self.title} at {self.remind_at}"
