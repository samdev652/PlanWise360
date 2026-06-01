from datetime import date, datetime, time, timedelta
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone

from diary.models import DiaryEntry
from goals.models import Goal, GoalStatus, GoalUpdate
from schedule.models import AISuggestionLog, Event, EventType
from tasks.models import Status as TaskStatus
from tasks.models import Task
from users.models import CustomUser, Profession

from .services import build_report_context, generate_grounded_report_narrative


class ReportServiceTests(TestCase):
	def setUp(self):
		self.user = CustomUser.objects.create_user(
			email="reporter@example.com",
			password="testpass123",
			full_name="Reporter Example",
			profession=Profession.ENGINEER,
		)

	def _set_task_created_at(self, task, value):
		Task.objects.filter(pk=task.pk).update(created_at=value)

	def _set_event_created_at(self, event, value):
		Event.objects.filter(pk=event.pk).update(created_at=value)

	def _set_diary_created_at(self, entry, value):
		DiaryEntry.objects.filter(pk=entry.pk).update(created_at=value)

	def _set_goal_created_at(self, goal, value):
		Goal.objects.filter(pk=goal.pk).update(created_at=value)

	def _set_goal_update_logged_at(self, update, value):
		GoalUpdate.objects.filter(pk=update.pk).update(logged_at=value)

	def _set_ai_log_created_at(self, log, value):
		AISuggestionLog.objects.filter(pk=log.pk).update(created_at=value)

	def test_build_report_context_uses_real_activity(self):
		reference_date = date(2026, 5, 27)
		period_start = date(2026, 5, 18)
		period_end = date(2026, 5, 24)

		task_one = Task.objects.create(
			user=self.user,
			title="Finish draft",
			category="Writing",
			priority="MEDIUM",
			status=TaskStatus.COMPLETED,
			due_date=period_end,
		)
		task_two = Task.objects.create(
			user=self.user,
			title="Review notes",
			category="Writing",
			priority="HIGH",
			status=TaskStatus.PENDING,
			due_date=period_end,
		)
		self._set_task_created_at(task_one, timezone.make_aware(datetime.combine(period_start, time(10, 0))))
		self._set_task_created_at(task_two, timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(11, 0))))

		event = Event.objects.create(
			user=self.user,
			title="Team meeting",
			event_type=EventType.MEETING,
			start_datetime=timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(15, 0))),
			end_datetime=timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(16, 0))),
		)
		self._set_event_created_at(event, timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(15, 0))))

		diary = DiaryEntry.objects.create(
			user=self.user,
			date=period_start + timedelta(days=1),
			content="Good progress today.",
			mood=4,
		)
		self._set_diary_created_at(diary, timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(20, 0))))

		goal = Goal.objects.create(
			user=self.user,
			title="Ship milestone",
			description="",
			profession_category="Engineer",
			target_value=10,
			current_value=6,
			unit="points",
			start_date=period_start,
			target_date=period_end,
			status=GoalStatus.ACTIVE,
		)
		self._set_goal_created_at(goal, timezone.make_aware(datetime.combine(period_start, time(9, 0))))

		goal_update = GoalUpdate.objects.create(goal=goal, value_added=2, note="Weekly update")
		self._set_goal_update_logged_at(goal_update, timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(9, 30))))

		ai_log = AISuggestionLog.objects.create(
			user=self.user,
			task_title="Plan next sprint",
			prompt_sent="",
			response_received="",
			selected_slot=None,
		)
		self._set_ai_log_created_at(ai_log, timezone.make_aware(datetime.combine(period_start + timedelta(days=1), time(8, 0))))

		context_start, context_end, report_context = build_report_context(self.user, "WEEKLY", reference_date=reference_date)

		self.assertEqual(context_start, period_start)
		self.assertEqual(context_end, period_end)
		self.assertEqual(report_context["activity"]["tasks_created"], 2)
		self.assertEqual(report_context["activity"]["tasks_completed"], 1)
		self.assertEqual(report_context["tasks"]["top_category"], "Writing")
		self.assertEqual(report_context["schedule"]["top_event_type"], EventType.MEETING)
		self.assertEqual(report_context["goals"]["goal_summary"], "0 completed goals, 1 active goals, 60% of tracked target value reached")
		self.assertEqual(report_context["interaction"]["best_day"], "Tuesday, May 19")

	@patch("reports.services.gemini_prompt", return_value="Only grounded facts.")
	def test_generate_grounded_report_narrative_prefers_ai_output(self, mocked_prompt):
		narrative = generate_grounded_report_narrative(
			{
				"activity": {"tasks_created": 1, "events_logged": 0, "diary_entries": 0, "task_completion_rate": 100, "tasks_completed": 1, "overdue_tasks": 0, "goal_updates": 0, "ai_suggestions": 0},
				"tasks": {"top_category": "Writing"},
				"schedule": {"top_event_type": "No events recorded"},
				"goals": {"goal_progress_rate": 0},
				"interaction": {"best_day": "Monday, May 18"},
			}
		)

		self.assertEqual(narrative, "Only grounded facts.")
		mocked_prompt.assert_called_once()
