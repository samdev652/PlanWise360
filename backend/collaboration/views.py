from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q
from django.shortcuts import get_object_or_404
import uuid
from tasks.models import Task
from users.models import CustomUser
from notifications.models import NotificationType
from notifications.services import create_notification
from .models import Workspace, SharedTask, WorkspaceActivity
from .serializers import WorkspaceSerializer, SharedTaskSerializer, WorkspaceActivitySerializer


def _broadcast_workspace_update(workspace_id, payload):
    from channels.layers import get_channel_layer
    from asgiref.sync import async_to_sync

    channel_layer = get_channel_layer()
    if channel_layer is None:
        return

    async_to_sync(channel_layer.group_send)(
        f'workspace_{workspace_id}',
        {
            'type': 'workspace_message',
            'message': payload,
        }
    )


def _parse_due_date(value):
    if value in (None, ""):
        return None

    if hasattr(value, "year") and hasattr(value, "month") and hasattr(value, "day"):
        return value

    value_str = str(value).strip()
    if not value_str:
        return None

    from datetime import datetime

    for pattern in ("%Y-%m-%d", "%Y/%m/%d", "%Y-%m-%dT%H:%M:%S", "%m/%d/%Y", "%d/%m/%Y"):
        try:
            return datetime.strptime(value_str, pattern).date()
        except ValueError:
            continue

    return None

class WorkspaceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = WorkspaceSerializer

    def get_queryset(self):
        return Workspace.objects.filter(
            Q(members=self.request.user) | Q(owner=self.request.user)
        ).distinct()

    def perform_create(self, serializer):
        workspace = serializer.save(owner=self.request.user)
        workspace.members.add(self.request.user)

    @action(detail=True, methods=['post'])
    def add_member(self, request, pk=None):
        workspace = self.get_object()
        email = (request.data.get('email') or '').strip().lower()

        if workspace.owner != request.user:
            return Response({"status": "error", "message": "Only the workspace owner can invite members."}, status=status.HTTP_403_FORBIDDEN)

        if not email:
            return Response({"status": "error", "message": "Email is required."}, status=status.HTTP_400_BAD_REQUEST)

        member = CustomUser.objects.filter(email__iexact=email).first()
        if not member:
            return Response({"status": "error", "message": "No user found with that email."}, status=status.HTTP_404_NOT_FOUND)

        workspace.members.add(member)
        WorkspaceActivity.objects.create(
            workspace=workspace,
            user=request.user,
            action=f"Invited {member.full_name or member.email} to the workspace",
        )
        create_notification(
            recipient=member,
            title=f"You've been added to {workspace.title}",
            body=f"{request.user.full_name} added you to the collaboration workspace '{workspace.title}'.",
            notification_type=NotificationType.COLLABORATION,
            action_url=f"/dashboard/collab/{workspace.id}",
        )
        _broadcast_workspace_update(workspace.id, {
            'type': 'workspace_update',
            'action': 'member_added',
            'workspace_id': str(workspace.id),
            'member_email': member.email,
        })
        return Response({
            "status": "success",
            "message": f"{member.full_name or member.email} added to the workspace.",
        })

    @action(detail=True, methods=['post'])
    def add_task(self, request, pk=None):
        workspace = self.get_object()
        task_identifier = (request.data.get('task_id') or request.data.get('task_title') or '').strip()
        assigned_to_email = (request.data.get('assigned_to_email') or '').strip().lower()
        note = request.data.get('note', '')
        category = (request.data.get('category') or 'General').strip() or 'General'
        description = (request.data.get('description') or '').strip()
        due_date = request.data.get('due_date')
        priority = (request.data.get('priority') or 'MEDIUM').strip().upper()

        if workspace.owner != request.user and request.user not in workspace.members.all():
            return Response({"status": "error", "message": "You are not a member of this workspace."}, status=status.HTTP_403_FORBIDDEN)

        if not task_identifier:
            return Response({"status": "error", "message": "Task title is required."}, status=status.HTTP_400_BAD_REQUEST)

        parsed_due_date = _parse_due_date(due_date)
        if due_date not in (None, "") and parsed_due_date is None:
            return Response({
                "status": "error",
                "message": "Invalid due date. Use YYYY-MM-DD or a similar date format like 2026/5/28.",
            }, status=status.HTTP_400_BAD_REQUEST)

        task = None
        try:
            task_uuid = uuid.UUID(task_identifier)
            task = Task.objects.filter(id=task_uuid, user=request.user).first()
        except (TypeError, ValueError):
            task = Task.objects.filter(user=request.user, title__iexact=task_identifier).first()

        if not task:
            task = Task.objects.create(
                user=request.user,
                title=task_identifier,
                description=description or None,
                category=category,
                priority=priority if priority in [choice[0] for choice in Task._meta.get_field('priority').choices] else 'MEDIUM',
                due_date=parsed_due_date,
            )
            WorkspaceActivity.objects.create(
                workspace=workspace,
                user=request.user,
                action=f"Created task '{task.title}' for the workspace",
            )

        assigned_user = request.user
        if assigned_to_email:
            assigned_user = CustomUser.objects.filter(email__iexact=assigned_to_email).first()
            if not assigned_user:
                return Response({"status": "error", "message": "No user found for the assignment email."}, status=status.HTTP_404_NOT_FOUND)
            if assigned_user not in workspace.members.all():
                return Response({"status": "error", "message": "Assigned user must be a workspace member."}, status=status.HTTP_400_BAD_REQUEST)

        shared_task, created = SharedTask.objects.get_or_create(
            workspace=workspace,
            task=task,
            assigned_to=assigned_user,
            defaults={"note": note},
        )
        if not created and note:
            shared_task.note = note
            shared_task.save(update_fields=['note'])

        WorkspaceActivity.objects.create(
            workspace=workspace,
            user=request.user,
            action=f"Shared task '{task.title}' with {assigned_user.full_name or assigned_user.email}",
        )
        create_notification(
            recipient=assigned_user,
            title=f"Task shared in {workspace.title}",
            body=f"{request.user.full_name} shared task '{task.title}' with you.",
            notification_type=NotificationType.COLLABORATION,
            action_url=f"/dashboard/collab/{workspace.id}",
        )
        _broadcast_workspace_update(workspace.id, {
            'type': 'workspace_update',
            'action': 'task_shared',
            'workspace_id': str(workspace.id),
            'task_id': str(task.id),
            'task_title': task.title,
        })
        return Response({
            "status": "success",
            "message": "Task shared successfully.",
            "data": SharedTaskSerializer(shared_task).data,
        })

class SharedTaskViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SharedTaskSerializer

    def get_queryset(self):
        return SharedTask.objects.filter(workspace__members=self.request.user)

class WorkspaceActivityViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = WorkspaceActivitySerializer

    def get_queryset(self):
        return WorkspaceActivity.objects.filter(workspace__members=self.request.user)
