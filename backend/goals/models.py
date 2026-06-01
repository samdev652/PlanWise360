import uuid
from django.db import models
from django.conf import settings

class GoalStatus(models.TextChoices):
    ACTIVE = 'ACTIVE', 'Active'
    COMPLETED = 'COMPLETED', 'Completed'
    ABANDONED = 'ABANDONED', 'Abandoned'

class Goal(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='goals')
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    profession_category = models.CharField(max_length=50)  # e.g., "Developer", "Athlete"
    
    target_value = models.FloatField()
    current_value = models.FloatField(default=0.0)
    unit = models.CharField(max_length=50)  # e.g., "kg", "pages", "sessions", "KES"
    
    start_date = models.DateField()
    target_date = models.DateField()
    
    status = models.CharField(max_length=20, choices=GoalStatus.choices, default=GoalStatus.ACTIVE)
    
    # [{ "title": "Buy book", "target": null, "achieved": true }]
    milestones = models.JSONField(default=list, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['target_date']

    def __str__(self):
        return f"{self.title} - {self.current_value}/{self.target_value} {self.unit}"

class GoalUpdate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    goal = models.ForeignKey(Goal, on_delete=models.CASCADE, related_name='updates')
    
    value_added = models.FloatField()
    note = models.TextField(blank=True, null=True)
    
    logged_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-logged_at']

    def __str__(self):
        return f"Added {self.value_added} to {self.goal.title}"
