from rest_framework import serializers

from apps.listings.models import Listing

from .models import Conversation, Message


class ParticipantSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.SerializerMethodField()

    def get_name(self, user):
        return user.first_name or user.email.split("@")[0]


class MessageSerializer(serializers.ModelSerializer):
    sender = ParticipantSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ["id", "sender", "body", "created_at", "read_at"]
        read_only_fields = ["id", "sender", "created_at", "read_at"]


class ConversationSerializer(serializers.ModelSerializer):
    other_participant = serializers.SerializerMethodField()
    listing_title = serializers.CharField(source="listing.title", read_only=True, default=None)
    listing_id = serializers.IntegerField(source="listing.id", read_only=True, default=None)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ["id", "other_participant", "listing_id", "listing_title", "last_message", "created_at"]

    def get_other_participant(self, conversation):
        request = self.context["request"]
        other = conversation.participants.exclude(pk=request.user.pk).first()
        return ParticipantSerializer(other).data if other else None

    def get_last_message(self, conversation):
        message = conversation.messages.order_by("-created_at").first()
        return MessageSerializer(message).data if message else None


class ConversationCreateSerializer(serializers.Serializer):
    listing_id = serializers.PrimaryKeyRelatedField(queryset=Listing.objects.all())
