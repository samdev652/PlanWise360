from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from .models import UserPreferences, CustomUser
from .settings_serializers import UserPreferencesSerializer, AvatarUploadSerializer, SettingsChangePasswordSerializer

def api_response(status_str, data=None, message="", http_status=200):
    return Response({"status": status_str, "data": data or {}, "message": message}, status=http_status)

class PreferencesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        prefs, _ = UserPreferences.objects.get_or_create(user=request.user)
        serializer = UserPreferencesSerializer(prefs)
        return api_response("success", serializer.data, "Preferences retrieved")

    def put(self, request):
        prefs, _ = UserPreferences.objects.get_or_create(user=request.user)
        serializer = UserPreferencesSerializer(prefs, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return api_response("success", serializer.data, "Preferences updated")
        return api_response("error", serializer.errors, "Validation failed", 400)

class UploadAvatarView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = AvatarUploadSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            # Return absolute URL if available
            pic_url = request.build_absolute_uri(request.user.profile_picture.url) if request.user.profile_picture else None
            return api_response("success", {"profile_picture": pic_url}, "Avatar uploaded")
        return api_response("error", serializer.errors, "Upload failed", 400)

class ChangePasswordSettingsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SettingsChangePasswordSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            request.user.set_password(serializer.validated_data["new_password"])
            request.user.save()
            return api_response("success", {}, "Password changed successfully")
        return api_response("error", serializer.errors, "Validation failed", 400)

class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        request.user.delete()
        return api_response("success", {}, "Account deleted successfully", 204)
