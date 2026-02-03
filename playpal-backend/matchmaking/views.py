from rest_framework import status, permissions, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Match, MatchPlayer
from .serializers import MatchSerializer
from django.db.models import Q

class MatchListView(generics.ListAPIView):
    serializer_class = MatchSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Match.objects.filter(status='open', match_datetime__gt=timezone.now())
        
        location = self.request.query_params.get('location')
        sport = self.request.query_params.get('sport')
        skill_level = self.request.query_params.get('skill_level')

        if location:
            queryset = queryset.filter(location__icontains=location)
        if sport:
            queryset = queryset.filter(sport__icontains=sport)
        if skill_level:
            queryset = queryset.filter(skill_level=skill_level)
            
        return queryset.order_by('match_datetime')

class MatchCreateView(generics.CreateAPIView):
    serializer_class = MatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        match = serializer.save(created_by=self.request.user)
        # Automatically add the creator as a player
        MatchPlayer.objects.create(match=match, player=self.request.user)
        
        # If match only needs 1 player (unlikely but for logic consistency)
        if match.joined_players_count >= match.required_players:
            match.status = 'closed'
            match.save()

class MatchJoinView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, match_id):
        match = get_object_or_404(Match, id=match_id)
        
        if match.status != 'open':
            return Response({'detail': 'Match is no longer open.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if match.match_datetime < timezone.now():
            return Response({'detail': 'Match has already started.'}, status=status.HTTP_400_BAD_REQUEST)

        if MatchPlayer.objects.filter(match=match, player=request.user).exists():
            return Response({'detail': 'You have already joined this match.'}, status=status.HTTP_400_BAD_REQUEST)

        if match.joined_players_count >= match.required_players:
             return Response({'detail': 'Match is full.'}, status=status.HTTP_400_BAD_REQUEST)

        MatchPlayer.objects.create(match=match, player=request.user)
        
        # Check if full and close
        if match.joined_players_count >= match.required_players:
            match.status = 'closed'
            match.save()
            
        return Response(MatchSerializer(match, context={'request': request}).data)

class MatchLeaveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, match_id):
        match = get_object_or_404(Match, id=match_id)
        match_player = MatchPlayer.objects.filter(match=match, player=request.user).first()
        
        if not match_player:
            return Response({'detail': 'You are not a player in this match.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if match.match_datetime < timezone.now():
            return Response({'detail': 'Cannot leave a match that has already started.'}, status=status.HTTP_400_BAD_REQUEST)

        match_player.delete()
        
        # Reopen if it was closed
        if match.status == 'closed' and match.joined_players_count < match.required_players:
            match.status = 'open'
            match.save()
            
        return Response({'detail': 'Successfully left the match.'})

class UserMatchesView(generics.ListAPIView):
    serializer_class = MatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Match.objects.filter(
            Q(created_by=self.request.user) | Q(players__player=self.request.user)
        ).distinct().order_by('-match_datetime')
