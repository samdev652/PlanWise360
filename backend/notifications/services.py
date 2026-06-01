from django.conf import settings
from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.html import strip_tags

from .models import Notification, NotificationType
from .broadcast import broadcast_notification


def _should_email_user(user) -> bool:
    preferences = getattr(user, "preferences", None)
    return bool(preferences and preferences.email_notifications)


def _send_notification_email(user, title: str, body: str, action_url: str = None) -> None:
    if not user.email:
        return

    frontend_url = settings.FRONTEND_URL.rstrip('/')
    link = f"{frontend_url}{action_url}" if action_url else frontend_url

    # Create HTML Email Content
    html_content = f"""
    <html>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f5; padding: 20px;">
            <div style="max-w-idth: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <h2 style="color: #2563eb;">PlanWise 360</h2>
                <h3 style="color: #1f2937;">{title}</h3>
                <p style="color: #4b5563; font-size: 16px;">Hi {user.full_name},</p>
                <p style="color: #4b5563; font-size: 16px; line-height: 1.5;">{body}</p>
                <div style="margin-top: 30px;">
                    <a href="{link}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">View in Dashboard</a>
                </div>
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
                <p style="color: #9ca3af; font-size: 12px; text-align: center;">You are receiving this email because you have notifications enabled in PlanWise 360.</p>
            </div>
        </body>
    </html>
    """
    text_content = strip_tags(html_content)

    msg = EmailMultiAlternatives(
        subject=f"PlanWise 360: {title}",
        body=text_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[user.email],
    )
    msg.attach_alternative(html_content, "text/html")
    try:
        msg.send(fail_silently=True)
    except Exception as e:
        print(f"SMTP Error: {e}")


def create_notification(
    *,
    recipient,
    title: str,
    body: str = "",
    notification_type: str = NotificationType.SYSTEM,
    action_url: str | None = None,
    send_email: bool = True,
):
    notification = Notification.objects.create(
        recipient=recipient,
        title=title,
        body=body,
        notification_type=notification_type,
        action_url=action_url,
    )

    if send_email and _should_email_user(recipient):
        _send_notification_email(recipient, title, body, action_url)
        
    from .serializers import NotificationSerializer
    try:
        data = NotificationSerializer(notification).data
        broadcast_notification(recipient.id, data)
    except Exception as e:
        print(f"Error broadcasting notification: {e}")

    return notification