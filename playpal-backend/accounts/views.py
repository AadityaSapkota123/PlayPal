from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings

from .serializers import RegisterSerializer, UserSerializer, UserUpdateSerializer


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()

            # Send verification email
            token = default_token_generator.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            verify_link = f"{settings.FRONTEND_URL}/verify-email/{uid}/{token}/"
            
            send_mail(
                'Verify your PlayPal Account',
                f'Hi {user.username},\n\nPlease click the link to verify your email: {verify_link}',
                'noreply@playpal.com',
                [user.email],
                fail_silently=False,
            )

            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class EmailVerifyView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, uidb64, token):
        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({'detail': 'Invalid UID'}, status=status.HTTP_400_BAD_REQUEST)

        if default_token_generator.check_token(user, token):
            user.profile.is_email_verified = True
            user.profile.save()
            return Response({'detail': 'Email verified successfully'}, status=status.HTTP_200_OK)
        else:
            return Response({'detail': 'Invalid or expired token'}, status=status.HTTP_400_BAD_REQUEST)


class UserView(APIView):
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(UserSerializer(request.user).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class EmailLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response({'detail': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise AuthenticationFailed('Invalid credentials')

        if not user.check_password(password):
            raise AuthenticationFailed('Invalid credentials')

        refresh = RefreshToken.for_user(user)
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token)}, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'detail': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # For security reasons, don't reveal if user exists or not
            return Response({'detail': 'If an account exists with this email, a reset link will be sent.'}, status=status.HTTP_200_OK)

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        
        # In a real app, you would send this link via email
        # reset_link = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"
        # For now, we'll just log it or return it in the response for development
        print(f"Password reset link for {user.username}: /reset-password/{uid}/{token}/")

        return Response({'detail': 'If an account exists with this email, a reset link will be sent.'}, status=status.HTTP_200_OK)


from django.utils import timezone
from django.db.models import Sum, Q
from api.models import Booking
from matchmaking.models import MatchPlayer, Match
from tournaments.models import Tournament, TournamentMatch, Team

class PlayerStatsView(APIView):
    def get(self, request):
        user = request.user
        
        # Booking Stats
        confirmed_bookings = Booking.objects.filter(user=user, status='confirmed')
        completed_bookings = Booking.objects.filter(user=user, status='completed')
        
        # Calculate hours played from completed bookings
        total_seconds = sum([(b.end_time - b.start_time).total_seconds() for b in completed_bookings])
        hours_played = round(total_seconds / 3600, 1)
        
        # Matchmaking Stats
        joined_matches = MatchPlayer.objects.filter(player=user)
        completed_matches = Match.objects.filter(players__player=user, status='completed').distinct()
        
        # Tournament Stats
        player_teams = Team.objects.filter(Q(captain=user) | Q(players=user)).distinct()
        tournament_matches = TournamentMatch.objects.filter(Q(team_a__in=player_teams) | Q(team_b__in=player_teams)).distinct()
        
        # Count actual tournament trophies (wins of the whole tournament)
        tournament_wins = Tournament.objects.filter(winner__in=player_teams, status='completed').count()
        
        # Combined Stats
        games_played = completed_bookings.count() + completed_matches.count() + tournament_matches.filter(is_completed=True).count()
        
        upcoming_bookings = confirmed_bookings.filter(start_time__gt=timezone.now()).count()
        upcoming_matches = Match.objects.filter(players__player=user, status='open', match_datetime__gt=timezone.now()).distinct().count()
        upcoming_events = upcoming_bookings + upcoming_matches
        
        # Recent Activity (Last 5 items)
        # We'll combine bookings, matchmaking and tournament enrollments into a single list
        activities = []
        
        for b in Booking.objects.filter(user=user).order_by('-created_at')[:5]:
            activities.append({
                'id': f'booking-{b.id}',
                'type': 'Booking',
                'name': b.turf.name,
                'result': b.get_status_display(),
                'date': b.start_time.date().isoformat(),
                'location': b.turf.location
            })
            
        for m in Match.objects.filter(players__player=user).order_by('-match_datetime')[:5]:
            activities.append({
                'id': f'match-{m.id}',
                'type': 'Match',
                'name': f'{m.sport} Game',
                'result': m.get_status_display(),
                'date': m.match_datetime.date().isoformat(),
                'location': m.location
            })
            
        for t in Tournament.objects.filter(winner__in=player_teams, status='completed').order_by('-updated_at')[:5]:
            activities.append({
                'id': f'tournament-win-{t.id}',
                'type': 'Tournament',
                'name': t.name,
                'result': 'Champion',
                'date': t.updated_at.date().isoformat(),
                'location': t.location
            })
            
        # Sort combined activities by date desc
        activities = sorted(activities, key=lambda x: x['date'], reverse=True)[:5]

        return Response({
            'stats': [
                {'label': 'Games Played', 'value': str(games_played), 'icon': 'Gamepad2', 'color': 'text-blue-500', 'bg': 'bg-blue-500/10'},
                {'label': 'Tournaments Won', 'value': str(tournament_wins).zfill(2), 'icon': 'Trophy', 'color': 'text-yellow-500', 'bg': 'bg-yellow-500/10'},
                {'label': 'Upcoming', 'value': str(upcoming_events).zfill(2), 'icon': 'Calendar', 'color': 'text-brand-500', 'bg': 'bg-brand-500/10'},
                {'label': 'Hours Played', 'value': f'{hours_played}h', 'icon': 'Clock', 'color': 'text-purple-500', 'bg': 'bg-purple-500/10'},
            ],
            'recent_activity': activities
        })

class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        uidb64 = request.data.get('uid')
        token = request.data.get('token')
        new_password = request.data.get('password')

        if not all([uidb64, token, new_password]):
            return Response({'detail': 'UID, token, and new password are required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({'detail': 'Invalid UID'}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({'detail': 'Invalid or expired token'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()

        return Response({'detail': 'Password reset successful'}, status=status.HTTP_200_OK)
