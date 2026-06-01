from collections import Counter
from datetime import timedelta
import json

from django.utils import timezone

from diary.models import DiaryEntry
from goals.models import Goal, GoalUpdate
from schedule.models import AISuggestionLog, Event
from tasks.models import Status as TaskStatus
from tasks.models import Task

from utils.gemini_client import gemini_prompt


def get_report_period(period_type, reference_date=None):
    reference_date = reference_date or timezone.localdate()

    if period_type == "MONTHLY":
        start_date = (reference_date.replace(day=1) - timedelta(days=1)).replace(day=1)
        end_date = reference_date.replace(day=1) - timedelta(days=1)
    else:
        start_date = reference_date - timedelta(days=reference_date.weekday() + 7)
        end_date = start_date + timedelta(days=6)

    return start_date, end_date


def _day_label(day_value):
    if not day_value:
        return "N/A"
    return day_value.strftime("%A, %b %d")


def build_report_context(user, period_type, reference_date=None):
    start_date, end_date = get_report_period(period_type, reference_date=reference_date)

    tasks = list(Task.objects.filter(user=user, created_at__date__gte=start_date, created_at__date__lte=end_date))
    events = list(Event.objects.filter(user=user, start_datetime__date__gte=start_date, start_datetime__date__lte=end_date))
    diary_entries = list(DiaryEntry.objects.filter(user=user, date__gte=start_date, date__lte=end_date))
    goal_updates = list(GoalUpdate.objects.filter(goal__user=user, logged_at__date__gte=start_date, logged_at__date__lte=end_date))
    ai_suggestions = list(AISuggestionLog.objects.filter(user=user, created_at__date__gte=start_date, created_at__date__lte=end_date))
    goals = list(Goal.objects.filter(user=user, created_at__date__lte=end_date))

    total_tasks = len(tasks)
    completed_tasks = sum(1 for task in tasks if task.status == TaskStatus.COMPLETED)
    overdue_tasks = sum(
        1
        for task in tasks
        if task.due_date and task.due_date < end_date and task.status in [TaskStatus.PENDING, TaskStatus.IN_PROGRESS]
    )
    completion_rate = int((completed_tasks / total_tasks) * 100) if total_tasks else 0

    category_counts = Counter(task.category or "Uncategorized" for task in tasks)
    top_category = category_counts.most_common(1)[0][0] if category_counts else "No tasks recorded"

    event_type_counts = Counter(event.event_type for event in events)
    top_event_type = event_type_counts.most_common(1)[0][0] if event_type_counts else "No events recorded"

    daily_activity = Counter()
    for task in tasks:
        daily_activity[task.created_at.date()] += 1
    for event in events:
        daily_activity[event.start_datetime.date()] += 1
    for entry in diary_entries:
        daily_activity[entry.date] += 1
    for update in goal_updates:
        daily_activity[update.logged_at.date()] += 1
    for suggestion in ai_suggestions:
        daily_activity[suggestion.created_at.date()] += 1

    best_day = daily_activity.most_common(1)[0][0] if daily_activity else None

    total_goal_target = sum(goal.target_value for goal in goals if goal.target_value > 0)
    total_goal_progress = sum(min(goal.current_value, goal.target_value) for goal in goals if goal.target_value > 0)
    goal_progress_rate = int((total_goal_progress / total_goal_target) * 100) if total_goal_target else 0
    active_goals = sum(1 for goal in goals if goal.status == "ACTIVE")
    completed_goals = sum(1 for goal in goals if goal.status == "COMPLETED")

    mood_entries = [entry.mood for entry in diary_entries if entry.mood is not None]
    average_mood = round(sum(mood_entries) / len(mood_entries), 1) if mood_entries else None

    report_context = {
        "period_type": period_type,
        "period_name": "weekly" if period_type == "WEEKLY" else "monthly",
        "period_start": start_date.isoformat(),
        "period_end": end_date.isoformat(),
        "activity": {
            "tasks_created": total_tasks,
            "tasks_completed": completed_tasks,
            "task_completion_rate": completion_rate,
            "overdue_tasks": overdue_tasks,
            "events_logged": len(events),
            "diary_entries": len(diary_entries),
            "goal_updates": len(goal_updates),
            "ai_suggestions": len(ai_suggestions),
        },
        "tasks": {
            "top_category": top_category,
            "categories": dict(category_counts.most_common()),
        },
        "schedule": {
            "events_logged": len(events),
            "top_event_type": top_event_type,
            "event_types": dict(event_type_counts.most_common()),
        },
        "goals": {
            "tracked_goals": len(goals),
            "active_goals": active_goals,
            "completed_goals": completed_goals,
            "goal_progress_rate": goal_progress_rate,
        },
        "diary": {
            "entries": len(diary_entries),
            "average_mood": average_mood,
            "total_words": sum(entry.word_count for entry in diary_entries),
        },
        "interaction": {
            "best_day": _day_label(best_day),
            "best_day_value": best_day.isoformat() if best_day else None,
        },
    }

    report_context["goals"]["goal_summary"] = (
        f"{completed_goals} completed goals, {active_goals} active goals, {goal_progress_rate}% of tracked target value reached"
        if goals
        else "No goals tracked in this period"
    )

    return start_date, end_date, report_context


def generate_grounded_report_narrative(report_context):
    prompt = (
        "You are writing a productivity report summary from verified application data only.\n"
        "Rules:\n"
        "- Use only facts present in the JSON context.\n"
        "- Do not guess, infer, or invent numbers, motives, trends, or outcomes.\n"
        "- If a field is missing, null, or zero, say so plainly.\n"
        "- Keep the answer to 3 sentences maximum.\n"
        "- Sentence 1 should summarize overall activity.\n"
        "- Sentence 2 should highlight the strongest verified signal.\n"
        "- Sentence 3 should give one practical next step based only on the data.\n"
        "- Return plain text only.\n\n"
        f"JSON context:\n{json.dumps(report_context, ensure_ascii=False, indent=2)}"
    )

    fallback = _fallback_narrative(report_context)
    ai_text = gemini_prompt(prompt)
    cleaned = ai_text.strip() if ai_text else ""
    return cleaned or fallback


def _fallback_narrative(report_context):
    activity = report_context["activity"]
    tasks = report_context["tasks"]
    goals = report_context["goals"]
    interaction = report_context["interaction"]

    if activity["tasks_created"] == 0 and activity["events_logged"] == 0 and activity["diary_entries"] == 0:
        return "No recorded activity was found for this period, so there is nothing to summarize beyond the stored counts. Add tasks, events, goals, or diary entries to produce a richer report next time."

    return (
        f"You logged {activity['tasks_created']} tasks, {activity['events_logged']} events, and {activity['diary_entries']} diary entries in this period. "
        f"Your strongest verified signal was {tasks['top_category']} activity, and the most active day was {interaction['best_day']}. "
        f"Goal progress currently stands at {goals['goal_progress_rate']}%, so the next best step is to keep working on the categories that showed the most activity."
    )