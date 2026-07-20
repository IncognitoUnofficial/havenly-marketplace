from django.utils import timezone
from rest_framework import decorators, permissions, response, status, viewsets

from .models import Conversation, Message
from .serializers import ConversationCreateSerializer, ConversationSerializer, MessageSerializer


class ConversationViewSet(viewsets.GenericViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Conversation.objects.filter(participants=self.request.user)
            .select_related("listing")
            .prefetch_related("participants", "messages")
        )

    def list(self, request):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return response.Response(serializer.data)

    def create(self, request):
        serializer = ConversationCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing = serializer.validated_data["listing_id"]
        other_user = listing.host if listing.host_id != request.user.id else None
        if other_user is None:
            return response.Response(
                {"detail": "You can't message yourself about your own listing."}, status=400
            )

        conversation = (
            Conversation.objects.filter(listing=listing, participants=request.user)
            .filter(participants=other_user)
            .first()
        )
        if not conversation:
            conversation = Conversation.objects.create(listing=listing)
            conversation.participants.set([request.user, other_user])

        return response.Response(
            self.get_serializer(conversation).data, status=status.HTTP_201_CREATED
        )

    @decorators.action(detail=True, methods=["get", "post"])
    def messages(self, request, pk=None):
        conversation = self.get_object()

        if request.method == "POST":
            serializer = MessageSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            message = serializer.save(conversation=conversation, sender=request.user)
            return response.Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)

        conversation.messages.exclude(sender=request.user).filter(read_at__isnull=True).update(
            read_at=timezone.now()
        )
        messages = conversation.messages.select_related("sender")
        return response.Response(MessageSerializer(messages, many=True).data)
