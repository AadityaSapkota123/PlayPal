from rest_framework import serializers
from .models import Match, MatchPlayer
from django.contrib.auth.models import User

class MatchPlayerSerializer(serializers.ModelSerializer):
    player_username = serializers.CharField(source='player.username', read_only=True)

    class Meta:
        model = MatchPlayer
        fields = ['id', 'player', 'player_username', 'joined_at']

class MatchSerializer(serializers.ModelSerializer):
    creator_username = serializers.CharField(source='created_by.username', read_only=True)
    players = MatchPlayerSerializer(many=True, read_only=True)
    joined_players_count = serializers.IntegerField(read_only=True)
    slots_remaining = serializers.IntegerField(read_only=True)
    is_joined = serializers.SerializerMethodField()

    class Meta:
        model = Match
        fields = [
            'id', 'created_by', 'creator_username', 'sport', 'skill_level', 
            'location', 'match_datetime', 'required_players', 'status', 
            'players', 'joined_players_count', 'slots_remaining', 'is_joined',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_by', 'status']

    def get_is_joined(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return MatchPlayer.objects.filter(match=obj, player=request.user).exists()
        return False
