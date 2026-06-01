from rest_framework import serializers
from .models import Workspace, SharedTask, WorkspaceActivity
from tasks.serializers import TaskSerializer
from users.serializers import UserProfileSerializer

class WorkspaceSerializer(serializers.ModelSerializer):
    owner = UserProfileSerializer(read_only=True)
    members = UserProfileSerializer(many=True, read_only=True)
    shared_tasks = serializers.SerializerMethodField()

    def get_shared_tasks(self, obj):
        shared_tasks = obj.shared_tasks.select_related('task', 'assigned_to').all().order_by('-assigned_at')
        return [
            {
                'id': str(shared_task.id),
                'task_id': str(shared_task.task.id),
                'title': shared_task.task.title,
                'description': shared_task.task.description,
                'category': shared_task.task.category,
                'status': shared_task.task.status,
                'priority': shared_task.task.priority,
                'assigned_to': {
                    'id': str(shared_task.assigned_to.id),
                    'full_name': shared_task.assigned_to.full_name,
                    'email': shared_task.assigned_to.email,
                },
                'note': shared_task.note,
                'assigned_at': shared_task.assigned_at,
            }
            for shared_task in shared_tasks
        ]

    class Meta:
        model = Workspace
        fields = '__all__'

class SharedTaskSerializer(serializers.ModelSerializer):
    task = TaskSerializer(read_only=True)
    assigned_to = UserProfileSerializer(read_only=True)
    workspace = WorkspaceSerializer(read_only=True)
    class Meta:
        model = SharedTask
        fields = '__all__'

class WorkspaceActivitySerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    class Meta:
        model = WorkspaceActivity
        fields = '__all__'
