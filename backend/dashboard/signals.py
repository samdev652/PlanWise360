from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from tasks.models import Task
from goals.models import Goal, GoalUpdate
from schedule.models import Event
from notifications.broadcast import broadcast_dashboard_update

@receiver([post_save, post_delete], sender=Task)
@receiver([post_save, post_delete], sender=Goal)
@receiver([post_save, post_delete], sender=GoalUpdate)
@receiver([post_save, post_delete], sender=Event)
def broadcast_ui_refresh(sender, instance, **kwargs):
    if hasattr(instance, 'user') and instance.user:
        broadcast_dashboard_update(instance.user.id)
    elif hasattr(instance, 'goal') and hasattr(instance.goal, 'user') and instance.goal.user:
        broadcast_dashboard_update(instance.goal.user.id)
