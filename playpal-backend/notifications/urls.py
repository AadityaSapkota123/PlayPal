from django.urls import path
from .views import (
    NotificationListView, 
    NotificationMarkReadView, 
    NotificationMarkAllReadView,
    UnreadNotificationCountView
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification-list'),
    path('<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-mark-read'),
    path('mark-all-read/', NotificationMarkAllReadView.as_view(), name='notification-mark-all-read'),
    path('unread-count/', UnreadNotificationCountView.as_view(), name='notification-unread-count'),
]
