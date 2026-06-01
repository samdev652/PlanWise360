from celery import shared_task
from django.utils import timezone
from .models import Reminder
from notifications.models import NotificationType
from notifications.services import create_notification

@shared_task
def send_due_reminders():
    """
    Finds pending reminders that have reached their remind_at time
    and delivers them as in-app notifications and/or email.
    """
    now = timezone.now()
    pending_reminders = Reminder.objects.filter(is_sent=False, remind_at__lte=now)
    
    for reminder in pending_reminders:
        body = reminder.message or f"It's time for: {reminder.title}."
        send_email = reminder.delivery_method in ['EMAIL', 'BOTH']

        create_notification(
            recipient=reminder.user,
            title=reminder.title,
            body=body,
            notification_type=NotificationType.REMINDER,
            action_url="/notifications",
            send_email=send_email,
        )

        # Mark as sent
        reminder.is_sent = True
        reminder.save(update_fields=['is_sent', 'updated_at'])
        
    return f"Processed {pending_reminders.count()} reminders."
