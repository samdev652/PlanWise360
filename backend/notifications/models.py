import uuid
from django.db import models
from django.conf import settings

class NotificationType(models.TextChoices):
    REMINDER = 'REMINDER', 'Reminder'
    TASK_UPDATE = 'TASK_UPDATE', 'Task Update'
    GOAL_ACHIEVED = 'GOAL_ACHIEVED', 'Goal Achieved'
    COLLABORATION = 'COLLABORATION', 'Collaboration'
    SYSTEM = 'SYSTEM', 'System'
    REPORT_READY = 'REPORT_READY', 'Report Ready'

class Notification(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    body = models.TextField(blank=True, null=True)
    notification_type = models.CharField(max_length=20, choices=NotificationType.choices, default=NotificationType.SYSTEM)
    is_read = models.BooleanField(default=False)
    action_url = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.notification_type}] {self.title} - {self.recipient.username}"
