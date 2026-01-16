from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Customer, Lead
from .serializers import CustomerSerializer, LeadSerializer
from core.permissions import IsOwnerManagerOrAdmin, CanDeleteResource
from core.mixins import OwnershipFilterMixin

class CustomerViewSet(OwnershipFilterMixin, viewsets.ModelViewSet):
    """ViewSet for Customer CRUD with ownership enforcement"""
    queryset = Customer.objects.select_related('owner')
    serializer_class = CustomerSerializer
    permission_classes = [IsOwnerManagerOrAdmin, CanDeleteResource]
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'industry', 'owner']
    search_fields = ['name', 'industry', 'website']
    ordering_fields = ['name', 'created_at', 'updated_at']
    ordering = ['-created_at']

    def perform_create(self, serializer):
        """Assign current user as owner"""
        serializer.save(owner=self.request.user)


class LeadViewSet(OwnershipFilterMixin, viewsets.ModelViewSet):
    """ViewSet for Lead CRUD with ownership enforcement"""
    queryset = Lead.objects.select_related('assigned_to')
    serializer_class = LeadSerializer
    permission_classes = [IsOwnerManagerOrAdmin, CanDeleteResource]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'source', 'assigned_to']
    search_fields = ['first_name', 'last_name', 'company', 'email']
    ordering_fields = ['score', 'created_at']
    ordering = ['-score', '-created_at']

    def perform_create(self, serializer):
        """Assign current user as assigned_to"""
        serializer.save(assigned_to=self.request.user)
    
    def get_queryset(self):
        """Filter leads based on user role"""
        queryset = super().get_queryset()
        user = self.request.user
        
        if user.role == 'ADMIN':
            return queryset
        elif user.role == 'MANAGER':
            return queryset
        else:  # SALES
            # For leads, filter by assigned_to instead of owner
            return queryset.filter(assigned_to=user)

    @action(detail=True, methods=['post'])
    def convert(self, request, pk=None):
        """Convert lead to customer"""
        lead = self.get_object()
        
        if lead.status == 'converted':
            return Response(
                {'error': 'Lead already converted'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
            
        # Create customer from lead
        customer = Customer.objects.create(
            name=lead.company or f"{lead.first_name} {lead.last_name}".strip(),
            owner=request.user,
            status='active'
        )
        
        # Update lead status
        lead.status = 'converted'
        lead.save()
        
        return Response({
            'status': 'converted', 
            'customer_id': str(customer.id),
            'customer_name': customer.name
        })

