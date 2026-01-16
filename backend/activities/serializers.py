from rest_framework import serializers
from .models import Task, Activity
from django.contrib.contenttypes.models import ContentType

class ActivitySerializer(serializers.ModelSerializer):
    """Serializer for Activity model"""
    user_name = serializers.CharField(source='user.get_display_name', read_only=True)
    content_object_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Activity
        fields = ['id', 'type', 'notes', 'user', 'user_name', 'content_type', 
                  'object_id', 'content_object_url', 'created_at']
        read_only_fields = ['id', 'created_at', 'user', 'user_name']

    def create(self, validated_data):
        """Auto-assign user to current user"""
        if 'user' not in validated_data:
            validated_data['user'] = self.context['request'].user
        return super().create(validated_data)

    def get_content_object_url(self, obj):
        """Return string representation of related object"""
        return str(obj.content_object) if obj.content_object else None


class TaskSerializer(serializers.ModelSerializer):
    """Serializer for Task model with ownership"""
    owner_name = serializers.CharField(source='owner.get_display_name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_display_name', read_only=True)

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'due_date', 'status', 'priority', 
                  'owner', 'owner_name', 'assigned_to', 'assigned_to_name',
                  'content_type', 'object_id', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'owner_name', 'assigned_to_name']

    def create(self, validated_data):
        """Auto-assign owner to current user if not provided"""
        if 'owner' not in validated_data:
            validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)

