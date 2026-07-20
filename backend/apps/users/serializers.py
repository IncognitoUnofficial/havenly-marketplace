from django.contrib.auth import password_validation
from rest_framework import serializers

from .models import HostApplication, User, UserPreference


class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = ["notify_trips", "notify_messages", "notify_deals", "currency", "language"]


class UserSerializer(serializers.ModelSerializer):
    preferences = UserPreferenceSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "phone",
            "is_host_verified",
            "preferences",
        ]
        read_only_fields = ["id", "email", "is_host_verified"]


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "password"]

    def validate_password(self, value):
        password_validation.validate_password(value)
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        email = validated_data.pop("email")
        user = User(email=email, username=email, **validated_data)
        user.set_password(password)
        user.save()
        UserPreference.objects.create(user=user)
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    remember = serializers.BooleanField(default=True)


class HostApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = HostApplication
        fields = ["id", "note", "status", "created_at", "reviewed_at"]
        read_only_fields = ["id", "status", "created_at", "reviewed_at"]
