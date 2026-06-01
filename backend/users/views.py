"""Views for the users app — all auth endpoints."""
import uuid
from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView as BaseTokenRefreshView
from rest_framework_simplejwt.exceptions import TokenError

from .models import CustomUser
from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    UserProfileSerializer,
    ChangePasswordSerializer,
)
from .emails import send_verification_email


def api_response(status_str: str, data=None, message: str = "", http_status=200):
    """Standardised API response envelope."""
    return Response(
        {"status": status_str, "data": data or {}, "message": message},
        status=http_status,
    )


# ── Registration ──────────────────────────────────────────────────────────────

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return api_response("error", serializer.errors, "Validation failed.", status.HTTP_400_BAD_REQUEST)

        user = serializer.save()

        # Send verification email (non-blocking; console backend in dev)
        try:
            send_verification_email(user)
        except Exception:
            pass  # Don't block registration if email fails

        return api_response(
            "success",
            {"email": user.email},
            "Account created. Please check your email to verify your account.",
            status.HTTP_201_CREATED,
        )


# ── Login ─────────────────────────────────────────────────────────────────────

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return api_response("error", serializer.errors, "Login failed.", status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        profile = UserProfileSerializer(user, context={"request": request})

        return api_response(
            "success",
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": profile.data,
            },
            "Login successful.",
        )


# ── Logout ────────────────────────────────────────────────────────────────────

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return api_response("error", {}, "Refresh token is required.", status.HTTP_400_BAD_REQUEST)
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError as exc:
            return api_response("error", {}, str(exc), status.HTTP_400_BAD_REQUEST)
        return api_response("success", {}, "Logged out successfully.", status.HTTP_205_RESET_CONTENT)


# ── Token Refresh (wrapped to follow standard envelope) ───────────────────────

class TokenRefreshView(BaseTokenRefreshView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            return api_response("success", response.data, "Token refreshed.")
        return api_response("error", {}, "Token refresh failed.", response.status_code)


# ── Me (profile) ──────────────────────────────────────────────────────────────

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user, context={"request": request})
        return api_response("success", serializer.data, "Profile retrieved.")

    def put(self, request):
        serializer = UserProfileSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        if not serializer.is_valid():
            return api_response("error", serializer.errors, "Validation failed.", status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return api_response("success", serializer.data, "Profile updated.")


# ── Change Password ───────────────────────────────────────────────────────────

class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        if not serializer.is_valid():
            return api_response("error", serializer.errors, "Validation failed.", status.HTTP_400_BAD_REQUEST)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        return api_response("success", {}, "Password changed successfully.")


# ── Email Verification ────────────────────────────────────────────────────────

class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        token = request.query_params.get("token")
        if not token:
            return api_response("error", {}, "Verification token is required.", status.HTTP_400_BAD_REQUEST)
        try:
            token_uuid = uuid.UUID(str(token))
        except ValueError:
            return api_response("error", {}, "Invalid token format.", status.HTTP_400_BAD_REQUEST)
        try:
            user = CustomUser.objects.get(verification_token=token_uuid)
        except CustomUser.DoesNotExist:
            return api_response("error", {}, "Invalid or expired verification token.", status.HTTP_404_NOT_FOUND)
        if user.is_verified:
            return api_response("success", {}, "Email already verified.")
        user.is_verified = True
        user.save(update_fields=["is_verified"])
        return api_response("success", {"email": user.email}, "Email verified successfully.")
