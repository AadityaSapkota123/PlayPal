from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, UserView, EmailLoginView, PasswordResetRequestView, PasswordResetConfirmView, EmailVerifyView, PlayerStatsView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('verify-email/<str:uidb64>/<str:token>/', EmailVerifyView.as_view(), name='verify-email'),
    path('login/', TokenObtainPairView.as_view(), name='login'),
    path('login-email/', EmailLoginView.as_view(), name='login-email'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', UserView.as_view(), name='user-me'),
    path('stats/', PlayerStatsView.as_view(), name='player-stats'),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset-confirm/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
]
