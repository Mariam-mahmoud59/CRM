"""Mixins for common ViewSet functionality"""

class OwnershipFilterMixin:
    """Mixin to filter queryset based on user role"""
    
    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        
        if not user or not user.is_authenticated:
            return queryset.none()
        
        # ADMIN sees everything
        if user.role == 'ADMIN':
            return queryset
        
        # MANAGER sees everything (can be customized for team-based filtering)
        elif user.role == 'MANAGER':
            return queryset
        
        # SALES sees only their own records
        else:
            # Check if queryset model has 'owner' field
            if hasattr(queryset.model, 'owner'):
                return queryset.filter(owner=user)
            return queryset
