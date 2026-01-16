from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    """Only ADMIN users can access"""
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )

class IsAdminOrReadOnly(permissions.BasePermission):
    """ADMIN can write, others can read"""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role == 'ADMIN'
        )

class IsOwnerOrAdmin(permissions.BasePermission):
    """Object owner or ADMIN can access"""
    
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        if request.user.role == 'ADMIN':
            return True
        
        # Check if object has owner attribute
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        return False

class IsOwnerManagerOrAdmin(permissions.BasePermission):
    """Owner, MANAGER, or ADMIN can access"""
    
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        
        if request.user.role in ['ADMIN', 'MANAGER']:
            return True
        
        # Check if object has owner attribute
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        return False

class CanDeleteResource(permissions.BasePermission):
    """Only ADMIN and MANAGER can delete resources"""
    
    def has_permission(self, request, view):
        if request.method != 'DELETE':
            return True
        
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.role in ['ADMIN', 'MANAGER']
        )
