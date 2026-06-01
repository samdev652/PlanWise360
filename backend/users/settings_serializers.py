from rest_framework import serializers
from .models import UserPreferences, CustomUser
from django.contrib.auth.password_validation import validate_password

class UserPreferencesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreferences
        fields = [
            "timezone", "date_format", "time_format", "language",
            "theme", "email_notifications", "weekly_report_enabled",
            "profession_module_config"
        ]

class AvatarUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ["profile_picture"]

class SettingsChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    
    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect.")
        return value
