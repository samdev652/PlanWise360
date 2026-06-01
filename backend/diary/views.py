from datetime import datetime
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from .models import DiaryEntry
from .serializers import DiaryEntrySerializer
from tasks.models import Task, Status as TaskStatus
from goals.models import GoalUpdate
from utils.gemini_client import gemini_prompt
from django.conf import settings

def api_response(status_str, data=None, message="", http_status=200):
    return Response({"status": status_str, "data": data or {}, "message": message}, status=http_status)

class DiaryViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]
    lookup_field = 'date'

    def list(self, request):
        entries = DiaryEntry.objects.filter(user=request.user)
        serializer = DiaryEntrySerializer(entries, many=True)
        return api_response("success", serializer.data, "Diary entries retrieved")

    def create(self, request):
        serializer = DiaryEntrySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return api_response("success", serializer.data, "Entry created", status.HTTP_201_CREATED)
        return api_response("error", serializer.errors, "Validation failed", status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, date=None):
        try:
            entry = DiaryEntry.objects.get(user=request.user, date=date)
            serializer = DiaryEntrySerializer(entry)
            return api_response("success", serializer.data, "Entry retrieved")
        except DiaryEntry.DoesNotExist:
            return api_response("error", {}, "Entry not found", status.HTTP_404_NOT_FOUND)

    def update(self, request, date=None):
        try:
            entry, created = DiaryEntry.objects.get_or_create(user=request.user, date=date)
            serializer = DiaryEntrySerializer(entry, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return api_response("success", serializer.data, "Entry updated")
            return api_response("error", serializer.errors, "Validation failed", status.HTTP_400_BAD_REQUEST)
        except Exception as e:
             return api_response("error", {}, str(e), status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, date=None):
        try:
            entry = DiaryEntry.objects.get(user=request.user, date=date)
            entry.delete()
            return api_response("success", {}, "Entry deleted", status.HTTP_204_NO_CONTENT)
        except DiaryEntry.DoesNotExist:
            return api_response("error", {}, "Entry not found", status.HTTP_404_NOT_FOUND)

class GenerateAIPromptView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        date_str = request.data.get("date")
        if not date_str:
            return api_response("error", {}, "Date is required", 400)
            
        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return api_response("error", {}, "Invalid date format. Use YYYY-MM-DD", 400)

        user = request.user
        profession = user.get_profession_display_name()

        # Fetch tasks completed that day
        # In a real app we'd track "completion date", but updated_at on a COMPLETED task works as a proxy
        completed_tasks = Task.objects.filter(
            user=user, 
            status=TaskStatus.COMPLETED,
            updated_at__date=target_date
        )
        task_titles = [t.title for t in completed_tasks]

        if not task_titles:
            return api_response("error", {"disabled": True}, "No tasks completed on this date. Cannot generate a prompt.", 400)

        # Fetch goals progress that day
        goal_updates = GoalUpdate.objects.filter(
            goal__user=user,
            logged_at__date=target_date
        )
        goal_summaries = [f"Added {u.value_added} to {u.goal.title}" for u in goal_updates]

        # Generate prompt
        prompt_template = (
            f"You are a journaling coach for a {profession}.\n"
            f"Today they completed these tasks: {', '.join(task_titles)}.\n"
            f"They also made progress on: {', '.join(goal_summaries) if goal_summaries else 'No explicit goal updates'}.\n"
            "Write 1 thoughtful, specific reflection question to help them journal about their day.\n"
            "Make it personal to their profession.\n"
            "Return ONLY the question. No preamble."
        )

        prompt_text = gemini_prompt(prompt_template)
        if not prompt_text:
            return api_response("error", {}, "Failed to generate AI prompt", 500)

        entry, _ = DiaryEntry.objects.get_or_create(user=user, date=target_date)
        entry.ai_reflection_prompt = prompt_text
        entry.save()

        reminder = getattr(settings, 'REMINDER_NOTICE', 'We will send reminders about your activities to help you stay on track.')
        return api_response("success", {"prompt": prompt_text, "reminder": reminder}, "AI prompt generated")
