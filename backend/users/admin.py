"""Admin registration for CustomUser."""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin):
    list_display = ["email", "full_name", "profession", "is_verified", "is_active", "date_joined"]
    list_filter = ["profession", "is_verified", "is_active", "is_staff"]
    search_fields = ["email", "full_name"]
    ordering = ["-date_joined"]
    readonly_fields = ["id", "date_joined", "created_at", "updated_at", "verification_token"]

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal Info", {"fields": ("full_name", "profession", "profile_picture")}),
        ("Status", {"fields": ("is_verified", "is_active", "is_staff", "is_superuser")}),
        ("Verification", {"fields": ("verification_token",)}),
        ("Timestamps", {"fields": ("date_joined", "created_at", "updated_at")}),
        ("Permissions", {"fields": ("groups", "user_permissions")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "full_name", "profession", "password1", "password2"),
        }),
    )
