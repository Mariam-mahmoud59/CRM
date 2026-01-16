from rest_framework import serializers
from .models import Pipeline, Stage, Deal

class StageSerializer(serializers.ModelSerializer):
    """Serializer for Stage model"""
    
    class Meta:
        model = Stage
        fields = ['id', 'name', 'order', 'probability', 'color', 'pipeline']
        
    def validate(self, data):
        """Ensure order is unique within pipeline"""
        pipeline = data.get('pipeline')
        order = data.get('order')
        
        if self.instance:
            # Update case
            if Stage.objects.filter(
                pipeline=pipeline, 
                order=order
            ).exclude(id=self.instance.id).exists():
                raise serializers.ValidationError({
                    'order': 'Stage with this order already exists in this pipeline'
                })
        else:
            # Create case
            if Stage.objects.filter(pipeline=pipeline, order=order).exists():
                raise serializers.ValidationError({
                    'order': 'Stage with this order already exists in this pipeline'
                })
        
        return data


class PipelineSerializer(serializers.ModelSerializer):
    """Serializer for Pipeline model with nested stages"""
    stages = StageSerializer(many=True, read_only=True)
    stages_count = serializers.IntegerField(source='stages.count', read_only=True)
    
    class Meta:
        model = Pipeline
        fields = ['id', 'name', 'is_active', 'is_default', 'stages', 
                  'stages_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class DealSerializer(serializers.ModelSerializer):
    """Serializer for Deal model with related object names"""
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    stage_name = serializers.CharField(source='stage.name', read_only=True)
    owner_name = serializers.CharField(source='owner.get_display_name', read_only=True)
    pipeline_name = serializers.CharField(source='pipeline.name', read_only=True)
    
    class Meta:
        model = Deal
        fields = ['id', 'customer', 'customer_name', 'pipeline', 'pipeline_name',
                  'stage', 'stage_name', 'title', 'value', 'probability', 
                  'expected_close', 'status', 'owner', 'owner_name', 
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'customer_name', 
                            'stage_name', 'owner_name', 'pipeline_name']
    
    def validate(self, data):
        """Validate stage belongs to pipeline and value is positive"""
        stage = data.get('stage')
        pipeline = data.get('pipeline')
        
        if stage and pipeline and stage.pipeline != pipeline:
            raise serializers.ValidationError({
                'stage': 'Stage must belong to the selected pipeline'
            })
        
        if data.get('value', 0) < 0:
            raise serializers.ValidationError({
                'value': 'Value must be greater than or equal to 0'
            })
        
        return data
    
    def create(self, validated_data):
        """Auto-assign owner to current user if not provided"""
        if 'owner' not in validated_data:
            validated_data['owner'] = self.context['request'].user
        return super().create(validated_data)
