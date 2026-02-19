from rest_framework import generics, permissions, status, views, serializers
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.db.models import Q
from .models import Tournament, Team, Enrollment, TournamentMatch
from .serializers import TournamentSerializer, TeamSerializer, EnrollmentSerializer, TournamentMatchSerializer
from notifications.models import Notification
import math

class IsHost(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and 
            hasattr(request.user, 'profile') and 
            request.user.profile.role == 'host'
        )

class TournamentListCreateView(generics.ListCreateAPIView):
    serializer_class = TournamentSerializer

    def get_queryset(self):
        user = self.request.user
        # Hosts see their own tournaments (even unapproved)
        if user.is_authenticated and hasattr(user, 'profile') and user.profile.role == 'host':
            return Tournament.objects.filter(Q(is_approved=True) | Q(organizer=user)).order_by('-created_at')
        # Others only see approved tournaments
        return Tournament.objects.filter(is_approved=True).order_by('-created_at')

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsHost()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

class TournamentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Tournament.objects.all()
    serializer_class = TournamentSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsHost()]
        return [permissions.AllowAny()]

class TeamCreateView(generics.CreateAPIView):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(captain=self.request.user)

class EnrollmentCreateView(generics.CreateAPIView):
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        tournament = serializer.validated_data['tournament']
        if tournament.enrollments.count() >= tournament.max_teams:
            raise serializers.ValidationError("Tournament is full.")
        
        # Check if already enrolled
        team = serializer.validated_data['team']
        if Enrollment.objects.filter(tournament=tournament, team=team).exists():
            raise serializers.ValidationError("Team is already enrolled in this tournament.")
            
        serializer.save()

class MatchGenerationView(views.APIView):
    permission_classes = [IsHost]

    @transaction.atomic
    def post(self, request, tournament_id):
        tournament = get_object_or_404(Tournament, id=tournament_id, organizer=request.user)
        
        # Only generate if not already started
        if tournament.matches.exists():
            return Response(
                {"detail": "Matches already generated for this tournament."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get approved/paid teams
        teams = list(Team.objects.filter(enrollments__tournament=tournament, enrollments__status__in=['approved', 'paid']))
        
        n = len(teams)
        if n < 4:
            return Response(
                {"detail": "At least 4 teams are required to generate a bracket."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Shuffle teams for random seeding
        import random
        random.shuffle(teams)

        # Correct Single Elimination Bracket Logic
        # 1. Determine total rounds needed
        # next_pow_2 is the total number of slots in the "full" round (e.g., 4, 8, 16)
        total_rounds = math.ceil(math.log2(n))
        next_pow_2 = 2**total_rounds
        
        # 2. Calculate how many teams play in the first round vs how many get byes
        # Number of matches in round 1 = n - 2^(total_rounds - 1)
        # Example: n=5, rounds=3. Round 1 matches = 5 - 4 = 1.
        num_r1_matches = n - 2**(total_rounds - 1)
        num_byes = n - (2 * num_r1_matches)
        
        # 3. Create all matches for all rounds
        # We'll use a structure where Round 1 is the "Preliminary" round if needed
        # But to keep it simple for the UI, we'll always generate a power-of-2 bracket
        # and fill in byes.
        
        match_idx = 1
        round_matches = {}
        
        for r in range(1, total_rounds + 1):
            num_matches_in_round = 2**(total_rounds - r)
            round_name = f"Round {r}"
            if r == total_rounds: round_name = "Final"
            elif r == total_rounds - 1: round_name = "Semifinal"
            elif r == total_rounds - 2: round_name = "Quarterfinal"
            
            round_matches[r] = []
            for m in range(1, num_matches_in_round + 1):
                match = TournamentMatch.objects.create(
                    tournament=tournament,
                    round_name=round_name,
                    match_number=match_idx
                )
                round_matches[r].append(match)
                match_idx += 1

        # Link matches to their next round matches
        for r in range(1, total_rounds):
            current_round = round_matches[r]
            next_round = round_matches[r+1]
            for i in range(len(current_round)):
                match = current_round[i]
                next_match_idx = i // 2
                match.next_match = next_round[next_match_idx]
                match.save()

        # Seed the bracket
        # We need to seed teams such that byes are distributed correctly.
        # Standard approach: Seed teams into the first round matches.
        # If we have 5 teams, round 1 has 4 matches (Round of 8).
        # We fill matches with teams. If a match has only 1 team, it's a bye.
        
        # To ensure exactly 1 match in R1 for n=5, we actually need to 
        # think about the bracket differently. But for the UI, it's better to 
        # have 4 matches in R1 and 3 of them be byes.
        
        # Let's seed teams into the first round
        first_round_matches = round_matches[1]
        
        # We have 'n' teams. We need to fill 'next_pow_2' slots.
        # Slots with teams: n. Slots with BYEs: next_pow_2 - n.
        
        # Seed teams and byes
        for i in range(len(first_round_matches)):
            match = first_round_matches[i]
            
            # Team A
            if i*2 < n:
                match.team_a = teams[i*2]
            
            # Team B
            if i*2 + 1 < n:
                match.team_b = teams[i*2 + 1]
            
            # If only one team, they win by default (bye)
            if match.team_a and not match.team_b:
                match.winner = match.team_a
                match.is_completed = True
                match.save()
                
                # Advance winner to next round
                if match.next_match:
                    if i % 2 == 0:
                        match.next_match.team_a = match.winner
                    else:
                        match.next_match.team_b = match.winner
                    match.next_match.save()
            
            # Special case: If both are None (empty slot in a large bracket)
            elif not match.team_a and not match.team_b:
                match.is_completed = True # It's an empty match
                match.save()
            else:
                match.save()

        # Update tournament status to stop further enrollments
        tournament.status = 'in_progress'
        tournament.save()

        return Response({"detail": "Bracket generated successfully and registration closed."}, status=status.HTTP_201_CREATED)

class TournamentMatchesView(generics.ListAPIView):
    serializer_class = TournamentMatchSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return TournamentMatch.objects.filter(tournament_id=self.kwargs['tournament_id']).order_by('match_number')

class HostMyTournamentsView(generics.ListAPIView):
    serializer_class = TournamentSerializer
    permission_classes = [IsHost]

    def get_queryset(self):
        return Tournament.objects.filter(organizer=self.request.user).order_by('-created_at')

class HostTournamentEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsHost]

    def get_queryset(self):
        return Enrollment.objects.filter(tournament__organizer=self.request.user).order_by('-enrolled_at')

class EnrollmentActionView(views.APIView):
    permission_classes = [IsHost]

    def post(self, request, enrollment_id):
        action = request.data.get('action') # 'approve' or 'reject'
        enrollment = get_object_or_404(Enrollment, id=enrollment_id, tournament__organizer=request.user)
        
        if action == 'approve':
            enrollment.status = 'approved'
            enrollment.save()
            
            # Notify the captain
            Notification.objects.create(
                user=enrollment.team.captain,
                notification_type='enrollment_status',
                title='Enrollment Approved!',
                message=f'Your team "{enrollment.team.name}" has been approved for "{enrollment.tournament.name}".',
                link=f'/tournaments/{enrollment.tournament.id}'
            )
            
        elif action == 'reject':
            enrollment.status = 'rejected'
            enrollment.save()
            
            # Notify the captain
            Notification.objects.create(
                user=enrollment.team.captain,
                notification_type='enrollment_status',
                title='Enrollment Rejected',
                message=f'Unfortunately, your team "{enrollment.team.name}" enrollment for "{enrollment.tournament.name}" was rejected.',
                link=f'/tournaments/{enrollment.tournament.id}'
            )
            
        return Response(EnrollmentSerializer(enrollment).data)

class UpdateMatchResultView(views.APIView):
    permission_classes = [IsHost]

    def post(self, request, match_id):
        match = get_object_or_404(TournamentMatch, id=match_id, tournament__organizer=request.user)
        score_a = request.data.get('score_a', 0)
        score_b = request.data.get('score_b', 0)
        winner_id = request.data.get('winner_id')

        match.score_a = score_a
        match.score_b = score_b
        match.is_completed = True
        
        if winner_id:
            match.winner = get_object_or_404(Team, id=winner_id)
            # Logic to move winner to next round
            if match.next_match:
                # Find out if this match is the first or second previous match for the next_match
                # We can use match_number relative to round start or just check if team_a/team_b is empty
                # Better: Use the same logic as generation: if match_number is odd relative to round start.
                # Simplification: Just check if team_a is empty, if not, put in team_b. 
                # But wait, what if we re-update? 
                
                # Reliable way: Check the position of this match in its round.
                # For now, let's use a simpler heuristic: 
                # If this is the "top" match of the pair, it goes to team_a.
                # We can determine this by checking if the index in the current round is even.
                
                # Get all matches in this round to find the index
                current_round_matches = list(TournamentMatch.objects.filter(
                    tournament=match.tournament, 
                    round_name=match.round_name
                ).order_by('match_number'))
                
                try:
                    match_idx = current_round_matches.index(match)
                    if match_idx % 2 == 0:
                        match.next_match.team_a = match.winner
                    else:
                        match.next_match.team_b = match.winner
                    match.next_match.save()
                except ValueError:
                    pass
            else:
                # This is the final match (no next_match)
                # Auto-set the tournament winner
                match.tournament.winner = match.winner
                match.tournament.save()
            
        match.save()
        return Response(TournamentMatchSerializer(match).data)

class UpdateTournamentStatusView(views.APIView):
    permission_classes = [IsHost]

    def post(self, request, tournament_id):
        tournament = get_object_or_404(Tournament, id=tournament_id, organizer=request.user)
        new_status = request.data.get('status')
        
        if new_status in [s[0] for s in Tournament.STATUS_CHOICES]:
            tournament.status = new_status
            
            # Auto-set winner if tournament is completed
            if new_status == 'completed':
                final_match = TournamentMatch.objects.filter(tournament=tournament, round_name='Final').first()
                if final_match and final_match.winner:
                    tournament.winner = final_match.winner
            
            tournament.save()
            return Response(TournamentSerializer(tournament).data)
        
        return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

class TeamEnrollView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        tournament_id = request.data.get('tournament')
        tournament = get_object_or_404(Tournament, id=tournament_id)
        
        # Check if tournament status allows enrollment
        if tournament.status != 'registration_open':
            return Response({"detail": "Registration for this tournament is closed."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if tournament is full with approved teams
        approved_count = tournament.enrollments.filter(status__in=['approved', 'paid']).count()
        if approved_count >= tournament.max_teams:
            return Response({"detail": "Tournament is already full (approved slots filled)."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user already has a team enrolled
        if Enrollment.objects.filter(tournament=tournament, team__captain=request.user).exists():
            return Response({"detail": "You already have a team enrolled in this tournament."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create team
        team_data = {
            'name': request.data.get('name'),
            'contact_number': request.data.get('contact_number'),
            'player_names': request.data.get('player_names', ''),
            'city': request.data.get('city', ''),
            'description': request.data.get('description', ''),
            'captain': request.user.id
        }
        
        # Handle logo if present
        logo = request.FILES.get('logo')
        
        team_serializer = TeamSerializer(data=team_data)
        if team_serializer.is_valid():
            team = team_serializer.save(captain=request.user)
            if logo:
                team.logo = logo
                team.save()
            
            # Create enrollment
            enrollment = Enrollment.objects.create(
                tournament=tournament,
                team=team,
                status='pending'
            )

            # Notify Host
            Notification.objects.create(
                user=tournament.organizer,
                notification_type='enrollment_status',
                title='New Tournament Enrollment',
                message=f'New team "{team.name}" has requested to enroll in "{tournament.name}".',
                link='/dashboard/host/tournaments'
            )
            
            return Response(EnrollmentSerializer(enrollment).data, status=status.HTTP_201_CREATED)
        
        return Response(team_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
