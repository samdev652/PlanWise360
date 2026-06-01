from rest_framework import serializers
from .models import Event
from tasks.serializers import TaskSerializer

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'event_type', 'start_datetime',
            'end_datetime', 'location', 'is_all_day', 'color_code',
            'linked_task', 'reminder_minutes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        return super().create(validated_data)
