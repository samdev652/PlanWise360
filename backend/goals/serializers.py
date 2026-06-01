from rest_framework import serializers
from .models import Goal, GoalUpdate

class GoalUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoalUpdate
        fields = ['id', 'goal', 'value_added', 'note', 'logged_at']
        read_only_fields = ['id', 'logged_at']

class GoalSerializer(serializers.ModelSerializer):
    updates = GoalUpdateSerializer(many=True, read_only=True)
    completion_percentage = serializers.SerializerMethodField()

    class Meta:
        model = Goal
        fields = [
            'id', 'title', 'description', 'profession_category',
            'target_value', 'current_value', 'unit',
            'start_date', 'target_date', 'status', 'milestones',
            'completion_percentage', 'updates', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'profession_category']

    def get_completion_percentage(self, obj):
        if obj.target_value == 0:
            return 0
        percentage = (obj.current_value / obj.target_value) * 100
        return min(round(percentage, 1), 100)
