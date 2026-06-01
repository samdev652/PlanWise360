from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import Task, Status
from .serializers import TaskSerializer
from notifications.models import NotificationType
from notifications.services import create_notification

PROFESSION_CATEGORIES = {
    "ATHLETE": ["Training", "Recovery", "Nutrition", "Competition", "General"],
    "FARMER": ["Planting", "Harvesting", "Irrigation", "Market", "Maintenance", "General"],
    "TUTOR": ["Class Prep", "Teaching", "Grading", "Meetings", "General"],
    "STUDENT": ["Study", "Assignment", "Exam", "Research", "Extracurricular", "General"],
    "BUSINESS_OWNER": ["Strategy", "Finance", "Operations", "Marketing", "HR", "General"],
    "HEALTHCARE_WORKER": ["Patient Care", "Admin", "Training", "Consultation", "General"],
    "ENGINEER": ["Development", "Code Review", "Design", "Testing", "Deployment", "General"],
    "EVENT_PLANNER": ["Vendor Coordination", "Client Meeting", "Logistics", "Marketing", "General"],
    "FREELANCER": ["Client Work", "Pitching", "Invoicing", "Learning", "General"],
    "ACADEMIC_RESEARCHER": ["Literature Review", "Data Collection", "Writing", "Publishing", "General"],
}

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'priority', 'category']

    def get_queryset(self):
        # Users can only see their own tasks
        queryset = Task.objects.filter(user=self.request.user)
        
        # Date range filtering
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        if start_date:
            queryset = queryset.filter(due_date__gte=start_date)
        if end_date:
            queryset = queryset.filter(due_date__lte=end_date)
            
        return queryset

    def perform_create(self, serializer):
        task = serializer.save(user=self.request.user)
        create_notification(
            recipient=self.request.user,
            title="Task created",
            body=f"Your task '{task.title}' was created successfully.",
            notification_type=NotificationType.TASK_UPDATE,
            action_url="/dashboard/tasks",
        )

    @action(detail=False, methods=['get'])
    def categories(self, request):
        """Returns the default categories for the user's profession"""
        profession = request.user.profession
        categories = PROFESSION_CATEGORIES.get(profession, ["General", "Work", "Personal"])
        return Response({"status": "success", "data": categories})

    @action(detail=True, methods=['patch'])
    def status(self, request, pk=None):
        """Quickly update the task status (used in drag-and-drop)"""
        task = self.get_object()
        new_status = request.data.get('status')
        if new_status in [s[0] for s in Status.choices]:
            previous_status = task.status
            task.status = new_status
            task.save(update_fields=['status', 'updated_at'])
            if previous_status != new_status:
                create_notification(
                    recipient=request.user,
                    title="Task status updated",
                    body=f"Your task '{task.title}' is now marked as {task.get_status_display()}.",
                    notification_type=NotificationType.TASK_UPDATE,
                    action_url="/dashboard/tasks",
                )
            return Response({"status": "success", "data": TaskSerializer(task).data})
        return Response(
            {"status": "error", "message": "Invalid status."}, 
            status=status.HTTP_400_BAD_REQUEST
        )

    @action(detail=False, methods=['get'])
    def today(self, request):
        """Get tasks due today"""
        today = timezone.localdate()
        tasks = self.get_queryset().filter(due_date=today)
        serializer = self.get_serializer(tasks, many=True)
        return Response({
            "status": "success",
            "data": serializer.data
        })

    @action(detail=False, methods=['get'])
    def overdue(self, request):
        """Get tasks that are overdue and not completed/cancelled"""
        today = timezone.localdate()
        tasks = self.get_queryset().filter(
            due_date__lt=today
        ).exclude(
            status__in=[Status.COMPLETED, Status.CANCELLED]
        )
        serializer = self.get_serializer(tasks, many=True)
        return Response({
            "status": "success",
            "data": serializer.data,
            "count": tasks.count()
        })

    # Wrap standard responses in standard envelope if needed
    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})
        
    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data}, status=status.HTTP_201_CREATED)
