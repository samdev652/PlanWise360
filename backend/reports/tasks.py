from celery import shared_task
from django.contrib.auth import get_user_model
from django.utils import timezone
from .models import PeriodType
from datetime import timedelta
import requests

User = get_user_model()

@shared_task
def auto_generate_weekly_reports():
    users = User.objects.all()
    # In a real app we'd trigger a generate process per user
    # For now this is just a placeholder task for the beat scheduler
    pass
