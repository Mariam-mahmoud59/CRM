from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Pipeline, Stage, Deal
from .serializers import PipelineSerializer, StageSerializer, DealSerializer
from core.permissions import IsAdminOrReadOnly, IsOwnerManagerOrAdmin, CanDeleteResource
from core.mixins import OwnershipFilterMixin

class PipelineViewSet(viewsets.ModelViewSet):
    """ViewSet for Pipeline CRUD - Admin-only write access"""
    queryset = Pipeline.objects.prefetch_related('stages')
    serializer_class = PipelineSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['is_active', 'is_default']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']


class StageViewSet(viewsets.ModelViewSet):
    """ViewSet for Stage CRUD - Admin-only write access"""
    queryset = Stage.objects.select_related('pipeline')
    serializer_class = StageSerializer
    permission_classes = [IsAdminOrReadOnly]
    
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['pipeline']
    ordering_fields = ['order', 'name']
    ordering = ['pipeline', 'order']


class DealViewSet(OwnershipFilterMixin, viewsets.ModelViewSet):
    """ViewSet for Deal CRUD with ownership enforcement"""
    queryset = Deal.objects.select_related(
        'customer', 'pipeline', 'stage', 'owner'
    )
    serializer_class = DealSerializer
    permission_classes = [IsOwnerManagerOrAdmin, CanDeleteResource]
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'stage', 'pipeline', 'owner', 'customer']
    search_fields = ['title', 'customer__name']
    ordering_fields = ['value', 'expected_close', 'created_at', 'probability']
    ordering = ['-created_at']
    
    def perform_create(self, serializer):
        """Assign current user as owner"""
        serializer.save(owner=self.request.user)
    
    @action(detail=True, methods=['patch'])
    def move_stage(self, request, pk=None):
        """Move deal to a different stage"""
        deal = self.get_object()
        new_stage_id = request.data.get('stage')
        
        if not new_stage_id:
            return Response(
                {'error': 'Stage ID is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            new_stage = Stage.objects.get(id=new_stage_id)
        except Stage.DoesNotExist:
            return Response(
                {'error': 'Stage not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Validate stage belongs to deal's pipeline
        if new_stage.pipeline != deal.pipeline:
            return Response(
                {'error': 'Stage must belong to the deal\'s pipeline'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        deal.stage = new_stage
        deal.save()
        
        serializer = self.get_serializer(deal)
        return Response(serializer.data)
