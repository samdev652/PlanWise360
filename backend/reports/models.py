import uuid
from django.db import models
from django.conf import settings

class PeriodType(models.TextChoices):
    WEEKLY = 'WEEKLY', 'Weekly'
    MONTHLY = 'MONTHLY', 'Monthly'

class Report(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reports')
    period_type = models.CharField(max_length=20, choices=PeriodType.choices, default=PeriodType.WEEKLY)
    period_start = models.DateField()
    period_end = models.DateField()
    stats_json = models.JSONField(default=dict)
    ai_narrative = models.TextField(blank=True, null=True)
    pdf_file = models.FileField(upload_to='reports/pdfs/', blank=True, null=True)
    generated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-period_start']

    def __str__(self):
        return f"{self.period_type} Report for {self.user.username} ({self.period_start} to {self.period_end})"
