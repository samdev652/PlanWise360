from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Goal, GoalUpdate, GoalStatus
from .serializers import GoalSerializer, GoalUpdateSerializer
from django.db.models import Sum
from notifications.models import NotificationType
from notifications.services import create_notification

class GoalViewSet(viewsets.ModelViewSet):
    serializer_class = GoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Allow filtering by status
        qs = Goal.objects.filter(user=self.request.user)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter.upper())
        return qs

    def perform_create(self, serializer):
        goal = serializer.save(
            user=self.request.user,
            profession_category=self.request.user.get_profession_display_name()
        )
        create_notification(
            recipient=self.request.user,
            title="Goal created",
            body=f"Your goal '{goal.title}' has been created.",
            notification_type=NotificationType.SYSTEM,
            action_url="/dashboard/goals",
        )

    @action(detail=True, methods=['post'], url_path='log-progress')
    def log_progress(self, request, pk=None):
        goal = self.get_object()
        value_added = request.data.get('value_added')
        note = request.data.get('note', '')

        if value_added is None:
            return Response({"error": "value_added is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            value_added = float(value_added)
        except ValueError:
            return Response({"error": "value_added must be a number"}, status=status.HTTP_400_BAD_REQUEST)

        # Create update log
        update_log = GoalUpdate.objects.create(
            goal=goal,
            value_added=value_added,
            note=note
        )
        
        # Update goal progress
        goal.current_value += value_added
        
        # Auto-complete if target reached
        if goal.current_value >= goal.target_value and goal.status == GoalStatus.ACTIVE:
            goal.status = GoalStatus.COMPLETED
            create_notification(
                recipient=request.user,
                title="Goal achieved",
                body=f"Congratulations! You reached your goal '{goal.title}'.",
                notification_type=NotificationType.GOAL_ACHIEVED,
                action_url=f"/dashboard/goals/{goal.id}",
            )
            
        goal.save()
        
        return Response({
            "status": "success",
            "message": "Progress logged successfully",
            "goal": GoalSerializer(goal).data
        })

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        goal = self.get_object()
        updates = goal.updates.all().order_by('logged_at')
        serializer = GoalUpdateSerializer(updates, many=True)
        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=['get'])
    def summary(self, request):
        goals = self.get_queryset()
        active_count = goals.filter(status=GoalStatus.ACTIVE).count()
        completed_count = goals.filter(status=GoalStatus.COMPLETED).count()
        
        total_goals = goals.count()
        overall_progress = 0
        
        if total_goals > 0:
            total_target = sum(g.target_value for g in goals if g.target_value > 0)
            # Clamp each goal's progress to its target so a 200% goal doesn't artificially inflate others
            total_current = sum(min(g.current_value, g.target_value) for g in goals if g.target_value > 0)
            
            if total_target > 0:
                overall_progress = (total_current / total_target) * 100
                overall_progress = min(round(overall_progress, 1), 100)
                
        # Also grab top 3 active goals for dashboard widget
        top_active = goals.filter(status=GoalStatus.ACTIVE).order_by('-updated_at')[:3]
        top_active_data = GoalSerializer(top_active, many=True).data
                
        return Response({
            "status": "success",
            "data": {
                "active_goals": active_count,
                "completed_goals": completed_count,
                "overall_progress_percentage": overall_progress,
                "top_active_goals": top_active_data
            }
        })
        
    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})
        
    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data})

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        return Response({"status": "success", "data": response.data}, status=status.HTTP_201_CREATED)
