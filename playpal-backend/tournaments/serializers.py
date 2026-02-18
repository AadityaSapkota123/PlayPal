from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Tournament, Team, Enrollment, TournamentMatch

class TeamSerializer(serializers.ModelSerializer):
    captain_name = serializers.CharField(source='captain.username', read_only=True)
    players_count = serializers.IntegerField(source='players.count', read_only=True)

    class Meta:
        model = Team
        fields = [
            'id', 'name', 'captain', 'captain_name', 'players', 'players_count', 
            'contact_number', 'logo', 'player_names', 'city', 'description', 'created_at'
        ]
        read_only_fields = ['captain']

class TournamentSerializer(serializers.ModelSerializer):
    organizer_name = serializers.CharField(source='organizer.username', read_only=True)
    enrolled_teams_count = serializers.SerializerMethodField()
    user_enrollment = serializers.SerializerMethodField()

    class Meta:
        model = Tournament
        fields = [
            'id', 'name', 'sport', 'organizer', 'organizer_name', 'location', 
            'start_date', 'end_date', 'max_teams', 'registration_fee', 'prize_pool',
            'description', 'rules', 'status', 'is_approved', 'enrolled_teams_count',
            'user_enrollment', 'created_at', 'updated_at'
        ]
        read_only_fields = ['organizer', 'status', 'is_approved']

    def get_enrolled_teams_count(self, obj):
        # Only count approved or paid enrollments
        return obj.enrollments.filter(status__in=['approved', 'paid']).count()

    def get_user_enrollment(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            enrollment = obj.enrollments.filter(team__captain=request.user).first()
            if enrollment:
                return {
                    'id': enrollment.id,
                    'status': enrollment.status,
                    'team_name': enrollment.team.name
                }
        return None

class EnrollmentSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source='team.name', read_only=True)
    tournament_name = serializers.CharField(source='tournament.name', read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'tournament', 'tournament_name', 'team', 'team_name', 'status', 'enrolled_at']
        read_only_fields = ['status']

class TournamentMatchSerializer(serializers.ModelSerializer):
    team_a_name = serializers.CharField(source='team_a.name', read_only=True)
    team_b_name = serializers.CharField(source='team_b.name', read_only=True)
    winner_name = serializers.CharField(source='winner.name', read_only=True)

    class Meta:
        model = TournamentMatch
        fields = [
            'id', 'tournament', 'round_name', 'match_number', 
            'team_a', 'team_a_name', 'team_b', 'team_b_name', 
            'winner', 'winner_name', 'score_a', 'score_b', 
            'match_time', 'location', 'is_completed'
        ]
