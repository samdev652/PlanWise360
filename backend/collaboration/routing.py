from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/api/v1/ws/workspace/(?P<workspace_id>[\w-]+)/$', consumers.WorkspaceConsumer.as_asgi()),
]
