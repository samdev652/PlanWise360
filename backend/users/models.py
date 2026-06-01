"""Custom User model for PlanWise 360."""
import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class Profession(models.TextChoices):
    ATHLETE = "ATHLETE", "Athlete"
    FARMER = "FARMER", "Farmer"
    TUTOR = "TUTOR", "Tutor"
    STUDENT = "STUDENT", "Student"
    BUSINESS_OWNER = "BUSINESS_OWNER", "Business Owner"
    HEALTHCARE_WORKER = "HEALTHCARE_WORKER", "Healthcare Worker"
    ENGINEER = "ENGINEER", "Engineer"
    EVENT_PLANNER = "EVENT_PLANNER", "Event Planner"
    FREELANCER = "FREELANCER", "Freelancer"
    ACADEMIC_RESEARCHER = "ACADEMIC_RESEARCHER", "Academic Researcher"


class CustomUserManager(BaseUserManager):
    def create_user(self, email: str, password: str = None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, password: str, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_verified", True)
        extra_fields.setdefault("is_active", True)

        if not extra_fields.get("is_staff"):
            raise ValueError("Superuser must have is_staff=True.")
        if not extra_fields.get("is_superuser"):
            raise ValueError("Superuser must have is_superuser=True.")
        return self.create_user(email, password, **extra_fields)


class CustomUser(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=255)
    profession = models.CharField(
        max_length=30,
        choices=Profession.choices,
        default=Profession.STUDENT,
    )
    profile_picture = models.ImageField(
        upload_to="profile_pictures/",
        null=True,
        blank=True,
    )
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Email verification token
    verification_token = models.UUIDField(default=uuid.uuid4, editable=False)

    objects = CustomUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "users_customuser"
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.full_name} <{self.email}>"

    def get_profession_display_name(self):
        return Profession(self.profession).label if self.profession else ""

class ThemeChoice(models.TextChoices):
    LIGHT = "LIGHT", "Light"
    DARK = "DARK", "Dark"
    SYSTEM = "SYSTEM", "System"

class UserPreferences(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='preferences')
    timezone = models.CharField(max_length=100, default='UTC')
    date_format = models.CharField(max_length=20, default='YYYY-MM-DD')
    time_format = models.CharField(max_length=10, default='12h')
    language = models.CharField(max_length=10, default='en')
    theme = models.CharField(max_length=10, choices=ThemeChoice.choices, default=ThemeChoice.SYSTEM)
    email_notifications = models.BooleanField(default=True)
    weekly_report_enabled = models.BooleanField(default=True)
    profession_module_config = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f"{self.user.email} Preferences"

# Signal to create preferences when user is created
from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=CustomUser)
def create_user_preferences(sender, instance, created, **kwargs):
    if created:
        UserPreferences.objects.create(user=instance)
