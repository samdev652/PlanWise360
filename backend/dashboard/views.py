from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from goals.models import Goal, GoalStatus
from goals.serializers import GoalSerializer

PROFESSION_LABELS = {
    "ATHLETE": "Training Sessions",
    "FARMER": "Field Tasks",
    "TUTOR": "Classes Scheduled",
    "STUDENT": "Assignments Due",
    "BUSINESS_OWNER": "Pending Approvals",
    "HEALTHCARE_WORKER": "Patient Shifts",
    "ENGINEER": "Active Sprints",
    "EVENT_PLANNER": "Upcoming Events",
    "FREELANCER": "Active Projects",
    "ACADEMIC_RESEARCHER": "Papers Pending",
}

class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        profession = user.profession
        
        quick_stats_label = PROFESSION_LABELS.get(profession, "Pending Tasks")
        
        from tasks.models import Task, Status as TaskStatus
        from schedule.models import Event
        from diary.models import DiaryEntry
        from django.utils import timezone
        from datetime import timedelta
        
        # Get actual top 3 goals
        top_active_goals = Goal.objects.filter(
            user=user, 
            status=GoalStatus.ACTIVE
        ).order_by('-updated_at')[:3]
        
        goals_data = GoalSerializer(top_active_goals, many=True).data
        
        # Get real statistics from user data
        today = timezone.now().date()
        
        # Improved daily task metrics
        tasks_today = Task.objects.filter(user=user, due_date=today).count()
        tasks_created_today = Task.objects.filter(user=user, created_at__date=today).count()
        tasks_completed_today = Task.objects.filter(user=user, status=TaskStatus.COMPLETED, updated_at__date=today).count()
        
        upcoming_events = Event.objects.filter(user=user, start_datetime__gte=timezone.now()).count()
        events_today = Event.objects.filter(user=user, start_datetime__date=today).count()
        
        active_goals = Goal.objects.filter(user=user, status=GoalStatus.ACTIVE).count()
        
        # System Usage / Activity tracker over the last 7 days
        activity_history = []
        for i in range(6, -1, -1):
            d = today - timedelta(days=i)
            t_count = Task.objects.filter(user=user, created_at__date=d).count()
            e_count = Event.objects.filter(user=user, created_at__date=d).count()
            d_count = DiaryEntry.objects.filter(user=user, created_at__date=d).count()
            g_count = Goal.objects.filter(user=user, created_at__date=d).count()
            total_interactions = t_count + e_count + d_count + g_count
            activity_history.append({
                "date": d.strftime("%a"),
                "interactions": total_interactions,
                "tasks": t_count,
                "events": e_count
            })
        
        # Task break down
        tasks_pending = Task.objects.filter(user=user, status=TaskStatus.PENDING).count()
        tasks_in_progress = Task.objects.filter(user=user, status=TaskStatus.IN_PROGRESS).count()
        tasks_completed = Task.objects.filter(user=user, status=TaskStatus.COMPLETED).count()

        # Goal break down
        goals_active = Goal.objects.filter(user=user, status=GoalStatus.ACTIVE).count()
        goals_completed = Goal.objects.filter(user=user, status=GoalStatus.COMPLETED).count()
        goals_abandoned = Goal.objects.filter(user=user, status=GoalStatus.ABANDONED).count()

        # Get real unread notifications if notifications app exists
        try:
            from notifications.models import Notification
            unread_notifications = Notification.objects.filter(recipient=user, is_read=False).count()
        except Exception:
            unread_notifications = 0
        
        # Calculate real quick stats value based on profession interacting with tasks
        quick_stats_value = 0
        if profession == "ATHLETE":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Training', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        elif profession == "FARMER":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Field', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        elif profession == "TUTOR":
            quick_stats_value = Event.objects.filter(user=user, title__icontains='Class', start_datetime__gte=timezone.now()).count()
        elif profession == "STUDENT":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Assignment', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        elif profession == "BUSINESS_OWNER":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Approval', status=TaskStatus.PENDING).count()
        elif profession == "HEALTHCARE_WORKER":
            quick_stats_value = Event.objects.filter(user=user, title__icontains='Shift', start_datetime__gte=timezone.now()).count()
        elif profession == "ENGINEER":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Development', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        elif profession == "EVENT_PLANNER":
            quick_stats_value = Event.objects.filter(user=user, title__icontains='Event', start_datetime__gte=timezone.now()).count()
        elif profession == "FREELANCER":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Client', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        elif profession == "ACADEMIC_RESEARCHER":
            quick_stats_value = Task.objects.filter(user=user, category__icontains='Paper', status__in=[TaskStatus.PENDING, TaskStatus.IN_PROGRESS]).count()
        else:
            quick_stats_value = tasks_pending # Default fallback map
        
        data = {
            "tasks_count": tasks_today,
            "tasks_created_today": tasks_created_today,
            "tasks_completed_today": tasks_completed_today,
            "events_today": events_today,
            "tasks_breakdown": {
                "pending": tasks_pending,
                "in_progress": tasks_in_progress,
                "completed": tasks_completed
            },
            "goals_breakdown": {
                "active": goals_active,
                "completed": goals_completed,
                "abandoned": goals_abandoned
            },
            "upcoming_events": upcoming_events,
            "pending_goals": active_goals,
            "unread_notifications": unread_notifications,
            "quick_stats_label": quick_stats_label,
            "quick_stats_value": quick_stats_value,
            "top_active_goals": goals_data,
            "activity_history": activity_history,
        }
        
        return Response(
            {
                "status": "success",
                "data": data,
                "message": "Dashboard summary retrieved successfully."
            },
            status=status.HTTP_200_OK
        )
