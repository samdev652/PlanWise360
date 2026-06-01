from django.db import models
from django.conf import settings

class DiaryEntry(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='diary_entries')
    date = models.DateField()
    content = models.TextField(blank=True, default="")
    mood = models.IntegerField(choices=[(i, i) for i in range(1, 6)], null=True, blank=True)
    ai_reflection_prompt = models.TextField(blank=True, default="")
    tags = models.JSONField(default=list, blank=True)
    word_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'date')
        ordering = ['-date']

    def save(self, *args, **kwargs):
        # Auto-compute word count
        if self.content:
            import re
            words = re.findall(r'\b\w+\b', self.content)
            self.word_count = len(words)
        else:
            self.word_count = 0
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.email} - {self.date}"
