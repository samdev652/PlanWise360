"""URL routes for the users app — mounted at /api/v1/auth/."""
from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    TokenRefreshView,
    MeView,
    ChangePasswordView,
    VerifyEmailView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("token/refresh/", TokenRefreshView.as_view(), name="auth-token-refresh"),
    path("me/", MeView.as_view(), name="auth-me"),
    path("me/update/", MeView.as_view(), name="auth-me-update"),
    path("password/change/", ChangePasswordView.as_view(), name="auth-password-change"),
    path("verify-email/", VerifyEmailView.as_view(), name="auth-verify-email"),
]
