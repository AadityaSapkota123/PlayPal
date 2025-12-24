from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'turf_name', 'is_kyc_verified', 'phone_number', 'turf_registration_image']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']


class UserUpdateSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer()

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email', 'profile']

    def update(self, instance, validated_data):
        profile_data = validated_data.pop('profile', {})
        
        # Update User fields
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.email = validated_data.get('email', instance.email)
        instance.save()

        # Update Profile fields
        profile = instance.profile
        profile.phone_number = profile_data.get('phone_number', profile.phone_number)
        profile.turf_name = profile_data.get('turf_name', profile.turf_name)
        # Note: role should not be updated easily after creation for security reasons
        # Handle image update if provided
        if 'turf_registration_image' in profile_data:
            profile.turf_registration_image = profile_data.get('turf_registration_image')
        
        profile.save()
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password_confirm = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, default='player')
    
    # Turf Owner specific fields
    phone_number = serializers.CharField(required=False, allow_blank=True)
    turf_name = serializers.CharField(required=False, allow_blank=True)
    turf_registration_image = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name', 
                  'role', 'phone_number', 'turf_name', 'turf_registration_image']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('Username already taken')
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already registered')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match'})
        validate_password(attrs['password'])
        
        # Validate Turf Owner fields
        if attrs.get('role') == 'turf_owner':
            if not attrs.get('phone_number'):
                raise serializers.ValidationError({'phone_number': 'Phone number is required for Turf Owners.'})
            if not attrs.get('turf_name'):
                raise serializers.ValidationError({'turf_name': 'Turf name is required for Turf Owners.'})
            if not attrs.get('turf_registration_image'):
                raise serializers.ValidationError({'turf_registration_image': 'Turf registration image is required for Turf Owners.'})
        
        # Validate Host fields
        if attrs.get('role') == 'host':
            if not attrs.get('phone_number'):
                raise serializers.ValidationError({'phone_number': 'Phone number is required for Hosts.'})
        
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        role = validated_data.pop('role', 'player')
        phone_number = validated_data.pop('phone_number', None)
        turf_name = validated_data.pop('turf_name', None)
        turf_registration_image = validated_data.pop('turf_registration_image', None)
        
        validated_data.pop('password_confirm', None)
        
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        
        # Create UserProfile
        profile = UserProfile.objects.create(
            user=user, 
            role=role,
            phone_number=phone_number if role in ['turf_owner', 'host'] else None,
            turf_name=turf_name if role == 'turf_owner' else None,
            turf_registration_image=turf_registration_image if role == 'turf_owner' else None,
            is_kyc_verified=False # Set to False by default, requires admin approval
        )

        # Proactively create Turf object for owner to ensure it shows in admin for approval
        if role == 'turf_owner':
            from api.models import Turf
            Turf.objects.create(
                owner=user,
                name=turf_name,
                is_approved=False # Admin still needs to approve the facility
            )
        
        return user
