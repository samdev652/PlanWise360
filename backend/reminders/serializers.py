from rest_framework import serializers
from .models import Reminder

class ReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reminder
        fields = [
            'id', 'linked_task', 'linked_event', 'title', 'message',
            'remind_at', 'is_sent', 'delivery_method', 'is_ai_suggested',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'is_sent', 'created_at', 'updated_at']

    def create(self, validated_data):
        return super().create(validated_data)
