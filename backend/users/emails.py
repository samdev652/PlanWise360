"""Email utilities for the users app."""
from django.core.mail import send_mail
from django.conf import settings


def send_verification_email(user) -> None:
    """Send an account verification email to the user."""
    verification_url = (
        f"{settings.FRONTEND_URL}/auth/verify-email?token={user.verification_token}"
    )
    subject = "Verify your PlanWise 360 account"
    message = (
        f"Hi {user.full_name},\n\n"
        f"Welcome to PlanWise 360! Please verify your email address by clicking the link below:\n\n"
        f"{verification_url}\n\n"
        f"This link will remain valid until you verify your account.\n\n"
        f"If you didn't create an account, please ignore this email.\n\n"
        f"— The PlanWise 360 Team"
    )
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )
