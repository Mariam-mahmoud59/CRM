from rest_framework import serializers
from .models import Customer, Lead

class CustomerSerializer(serializers.ModelSerializer):
    """Serializer for Customer model with owner information"""
    owner_name = serializers.CharField(source='owner.get_display_name', read_only=True)
    
    class Meta:
        model = Customer
        fields = ['id', 'name', 'industry', 'website', 'status', 'owner', 
                  'owner_name', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'owner_name']
    
    def create(self, validated_data):
        """Auto-assign owner to current user if not provided"""
        if 'owner' not in validated_data:
            validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)


class LeadSerializer(serializers.ModelSerializer):
    """Serializer for Lead model with assigned user information"""
    assigned_to_name = serializers.CharField(source='assigned_to.get_display_name', read_only=True)
    
    class Meta:
        model = Lead
        fields = ['id', 'first_name', 'last_name', 'email', 'company', 'source', 
                  'status', 'score', 'assigned_to', 'assigned_to_name', 
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'score', 'assigned_to_name']
    
    def create(self, validated_data):
        """Auto-assign to current user if not provided"""
        if 'assigned_to' not in validated_data:
            validated_data['assigned_to'] = self.context['request'].user
        return super().create(validated_data)

