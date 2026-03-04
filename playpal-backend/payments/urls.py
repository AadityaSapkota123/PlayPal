from django.urls import path
from .views import (
    EsewaPaymentInitView, 
    EsewaPaymentVerifyView,
    KhaltiPaymentInitView,
    KhaltiPaymentVerifyView
)

urlpatterns = [
    path('esewa/init/', EsewaPaymentInitView.as_view(), name='esewa-init'),
    path('esewa/verify/', EsewaPaymentVerifyView.as_view(), name='esewa-verify'),
    path('khalti/init/', KhaltiPaymentInitView.as_view(), name='khalti-init'),
    path('khalti/verify/', KhaltiPaymentVerifyView.as_view(), name='khalti-verify'),
]
