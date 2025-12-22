from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    ROLE_CHOICES = (
        ('player', 'Player'),
        ('turf_owner', 'Turf Owner'),
        ('host', 'Host'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='player')
    
    # Turf Owner specific fields
    phone_number = models.CharField(max_length=20, blank=True, null=True)
    turf_name = models.CharField(max_length=100, blank=True, null=True)
    turf_registration_image = models.ImageField(upload_to='turf_registrations/', blank=True, null=True)
    is_kyc_verified = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.user.username} - {self.role}"
