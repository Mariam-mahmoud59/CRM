from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
import uuid

class Pipeline(models.Model):
    """Sales pipeline model"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True, null=True, blank=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        # Ensure only one default pipeline
        if self.is_default:
            Pipeline.objects.filter(is_default=True).update(is_default=False)
        super().save(*args, **kwargs)


class Stage(models.Model):
    """Pipeline stage model with ordering"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    pipeline = models.ForeignKey(Pipeline, on_delete=models.CASCADE, related_name='stages')
    name = models.CharField(max_length=100)
    order = models.PositiveIntegerField()
    probability = models.PositiveIntegerField(
        default=0, 
        help_text='Win probability percentage (0-100)'
    )
    color = models.CharField(max_length=7, default='#3b82f6')

    class Meta:
        ordering = ['pipeline', 'order']
        unique_together = [['pipeline', 'order']]
        indexes = [
            models.Index(fields=['pipeline', 'order']),
        ]

    def __str__(self):
        return f"{self.pipeline.name} - {self.name}"


class Deal(models.Model):
    """Deal/Opportunity model"""
    
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('won', 'Won'),
        ('lost', 'Lost'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    customer = models.ForeignKey(
        'customers.Customer', 
        on_delete=models.PROTECT, 
        related_name='deals',
        null=True,
        blank=True
    )
    pipeline = models.ForeignKey(
        Pipeline, 
        on_delete=models.PROTECT, 
        related_name='deals',
        null=True,
        blank=True
    )
    stage = models.ForeignKey(
        Stage, 
        on_delete=models.PROTECT, 
        related_name='deals',
        null=True,
        blank=True
    )
    title = models.CharField(max_length=255)
    value = models.DecimalField(max_digits=12, decimal_places=2)
    probability = models.PositiveIntegerField(default=0)
    expected_close = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='open')
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.PROTECT, 
        related_name='deals',
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['owner', 'status']),
            models.Index(fields=['stage']),
            models.Index(fields=['expected_close']),
            models.Index(fields=['pipeline']),
        ]
    
    def __str__(self):
        return self.title
    
    def clean(self):
        """Validate stage belongs to pipeline"""
        if self.stage and self.pipeline and self.stage.pipeline != self.pipeline:
            raise ValidationError({
                'stage': 'Stage must belong to the selected pipeline'
            })
        
        # Validate value
        if self.value < 0:
            raise ValidationError({
                'value': 'Value must be greater than or equal to 0'
            })
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

