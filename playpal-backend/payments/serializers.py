from rest_framework import serializers
from .models import Payment

class PaymentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'user', 'user_name', 'booking', 'enrollment', 
            'amount', 'transaction_id', 'payment_method', 'status', 
            'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'status', 'transaction_id']
