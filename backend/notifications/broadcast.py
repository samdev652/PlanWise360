from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

def broadcast_dashboard_update(user_id):
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    async_to_sync(channel_layer.group_send)(
        f'notify_{user_id}',
        {
            'type': 'send_notification',
            'notification': {
                'type': 'dashboard_update',
                'title': 'System Update',
                'body': 'Dashboard metrics have been updated.'
            }
        }
    )

def broadcast_notification(user_id, notification_data):
    channel_layer = get_channel_layer()
    if channel_layer is None:
        return
    async_to_sync(channel_layer.group_send)(
        f'notify_{user_id}',
        {
            'type': 'send_notification',
            'notification': notification_data
        }
    )
