from rest_framework import generics, serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("id", "title", "message", "is_read", "created_at")


class NotificationList(generics.ListAPIView):
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return self.request.user.notifications.all()[:50]


class MarkRead(APIView):
    def post(self, request, pk=None):
        items = request.user.notifications.all()
        if pk:
            generics.get_object_or_404(items, pk=pk)
            items = items.filter(pk=pk)
        items.update(is_read=True)
        return Response({"message": "Marked as read."})
