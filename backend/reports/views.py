from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count, Q
from customers.models import Customer
from sales.models import Deal
from activities.models import Task
from datetime import datetime, timedelta

class DashboardViewSet(viewsets.GenericViewSet):
    """ViewSet for dashboard summary and analytics"""
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """
        Get dashboard summary with aggregated data
        Returns:
            - total_customers: Count of customers
            - pipeline_value: Sum of open deal values
            - deals_by_stage: Deals grouped by stage with counts and values
            - recent_tasks: Upcoming tasks in next 7 days
        """
        user = request.user
        
        # Filter based on role
        if user.role == 'ADMIN':
            customers = Customer.objects.all()
            deals = Deal.objects.all()
            tasks = Task.objects.all()
        elif user.role == 'MANAGER':
            # Manager sees all records (can be customized for team-based filtering)
            customers = Customer.objects.all()
            deals = Deal.objects.all()
            tasks = Task.objects.all()
        else:  # SALES
            customers = Customer.objects.filter(owner=user)
            deals = Deal.objects.filter(owner=user)
            tasks = Task.objects.filter(Q(owner=user) | Q(assigned_to=user))
        
        # Total customers
        total_customers = customers.count()
        
        # Pipeline value (sum of open deals)
        pipeline_value = deals.filter(status='open').aggregate(
            total=Sum('value')
        )['total'] or 0
        
        # Deals by stage (for open deals)
        deals_by_stage = list(
            deals.filter(status='open')
            .values('stage__name', 'stage__id', 'stage__order')
            .annotate(
                count=Count('id'),
                value=Sum('value')
            )
            .order_by('stage__order')
        )
        
        # Format deals_by_stage for frontend
        formatted_deals_by_stage = [
            {
                'stage_id': str(item['stage__id']),
                'stage_name': item['stage__name'],
                'count': item['count'],
                'value': float(item['value']) if item['value'] else 0
            }
            for item in deals_by_stage
        ]
        
        # Recent tasks (next 7 days, pending or in_progress)
        next_week = datetime.now() + timedelta(days=7)
        recent_tasks = tasks.filter(
            status__in=['pending', 'in_progress'],
            due_date__lte=next_week
        ).order_by('due_date')[:10].values(
            'id', 'title', 'due_date', 'priority', 'status'
        )
        
        # Format recent_tasks
        formatted_tasks = [
            {
                'id': str(task['id']),
                'title': task['title'],
                'due_date': task['due_date'],
                'priority': task['priority'],
                'status': task['status']
            }
            for task in recent_tasks
        ]
        
        return Response({
            'total_customers': total_customers,
            'pipeline_value': float(pipeline_value),
            'deals_by_stage': formatted_deals_by_stage,
            'recent_tasks': formatted_tasks,
        })
