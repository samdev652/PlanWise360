from rest_framework import serializers
from .models import DiaryEntry

class DiaryEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = DiaryEntry
        fields = ['id', 'date', 'content', 'mood', 'ai_reflection_prompt', 'tags', 'word_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'word_count', 'created_at', 'updated_at']
