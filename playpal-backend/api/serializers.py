from rest_framework import serializers
from .models import Turf, Booking

class TurfSerializer(serializers.ModelSerializer):
    class Meta:
        model = Turf
        fields = ['id', 'name', 'location', 'description', 'price_per_hour', 'image', 'is_active']
        read_only_fields = ['owner']

class TurfAnalyticsSerializer(serializers.Serializer):
    total_income = serializers.DecimalField(max_digits=15, decimal_places=2)
    daily_average = serializers.DecimalField(max_digits=15, decimal_places=2)
    monthly_income = serializers.ListField(child=serializers.DictField())

class BookingSerializer(serializers.ModelSerializer):
    turf_name = serializers.CharField(source='turf.name', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Booking
        fields = ['id', 'turf', 'turf_name', 'user', 'user_name', 'start_time', 'end_time', 'total_price', 'status', 'created_at', 'updated_at']
        read_only_fields = ('user', 'total_price', 'status')
