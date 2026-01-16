from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Task, Activity
from .serializers import TaskSerializer, ActivitySerializer
from core.permissions import IsOwnerManagerOrAdmin, CanDeleteResource
from core.mixins import OwnershipFilterMixin

class ActivityViewSet(viewsets.ModelViewSet):
    """ViewSet for Activity CRUD"""
    queryset = Activity.objects.select_related('user')
    serializer_class = ActivitySerializer
    permission_classes = [IsOwnerManagerOrAdmin]
    
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['type', 'user', 'content_type', 'object_id']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def perform_create(self, serializer):
        """Assign current user"""
        serializer.save(user=self.request.user)


class TaskViewSet(OwnershipFilterMixin, viewsets.ModelViewSet):
    """ViewSet for Task CRUD with ownership enforcement"""
    queryset = Task.objects.select_related('owner', 'assigned_to')
    serializer_class = TaskSerializer
    permission_classes = [IsOwnerManagerOrAdmin, CanDeleteResource]
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'priority', 'assigned_to']
    search_fields = ['title', 'description']
    ordering_fields = ['due_date', 'priority', 'created_at']
    ordering = ['due_date']
    
    def perform_create(self, serializer):
        """Assign current user as owner"""
        serializer.save(owner=self.request.user)
    
    def get_queryset(self):
        """Filter tasks based on user role and add due date filtering"""
        queryset = super().get_queryset()
        user = self.request.user
        
        # Role-based filtering
        if user.role == 'ADMIN':
            pass  # See all tasks
        elif user.role == 'MANAGER':
            pass  # See all tasks
        else:  # SALES
            # See tasks they own or are assigned to
            queryset = queryset.filter(Q(owner=user) | Q(assigned_to=user))
        
        # Filter by due date range
        due_from = self.request.query_params.get('due_from')
        due_to = self.request.query_params.get('due_to')
        
        if due_from:
            queryset = queryset.filter(due_date__gte=due_from)
        if due_to:
            queryset = queryset.filter(due_date__lte=due_to)
        
        return queryset
