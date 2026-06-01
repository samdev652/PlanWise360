from rest_framework import serializers
from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'category', 'priority', 
            'status', 'due_date', 'due_time', 'is_recurring', 
            'recurrence_pattern', 'tags', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        # The user is injected in the view's perform_create
        return super().create(validated_data)
