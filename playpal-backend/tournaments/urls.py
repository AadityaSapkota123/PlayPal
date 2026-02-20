from django.urls import path
from rest_framework import generics
from .models import Tournament, Team, Enrollment, TournamentMatch
from .serializers import TournamentSerializer, TeamSerializer, EnrollmentSerializer, TournamentMatchSerializer
from .views import (
    TournamentListCreateView, 
    TournamentDetailView, 
    TeamCreateView, 
    EnrollmentCreateView, 
    MatchGenerationView,
    TournamentMatchesView,
    HostMyTournamentsView,
    HostTournamentEnrollmentsView,
    EnrollmentActionView,
    TeamEnrollView,
    UpdateMatchResultView,
    UpdateTournamentStatusView,
    IsHost
)

urlpatterns = [
    path('', TournamentListCreateView.as_view(), name='tournament-list'),
    path('<int:pk>/', TournamentDetailView.as_view(), name='tournament-detail'),
    path('<int:tournament_id>/status/', UpdateTournamentStatusView.as_view(), name='tournament-status'),
    path('<int:tournament_id>/matches/', TournamentMatchesView.as_view(), name='tournament-matches'),
    path('<int:match_id>/match-result/', UpdateMatchResultView.as_view(), name='match-result'),
    path('<int:tournament_id>/generate-bracket/', MatchGenerationView.as_view(), name='generate-bracket'),
    path('teams/create/', TeamCreateView.as_view(), name='team-create'),
    path('enroll/', EnrollmentCreateView.as_view(), name='enroll'),
    path('host/my-tournaments/', HostMyTournamentsView.as_view(), name='host-my-tournaments'),
    path('host/enrollments/', HostTournamentEnrollmentsView.as_view(), name='host-enrollments'),
    path('enrollments/<int:enrollment_id>/action/', EnrollmentActionView.as_view(), name='enrollment-action'),
    path('team-enroll/', TeamEnrollView.as_view(), name='team-enroll'),
]
