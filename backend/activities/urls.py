from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, ActivityViewSet

router = DefaultRouter()
router.register(r'tasks', TaskViewSet)
router.register(r'activities', ActivityViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
