from django.urls import path
from .settings_views import PreferencesView, UploadAvatarView, ChangePasswordSettingsView, DeleteAccountView

urlpatterns = [
    path("preferences/", PreferencesView.as_view(), name="settings-preferences"),
    path("change-password/", ChangePasswordSettingsView.as_view(), name="settings-change-password"),
    path("upload-avatar/", UploadAvatarView.as_view(), name="settings-upload-avatar"),
    path("delete-account/", DeleteAccountView.as_view(), name="settings-delete-account"),
]
