from django.db import models
from django.contrib.auth.models import User

class Match(models.Model):
    STATUS_CHOICES = (
        ('open', 'Open'),
        ('closed', 'Closed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )

    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='created_matches')
    sport = models.CharField(max_length=50)
    skill_level = models.CharField(max_length=50)
    location = models.CharField(max_length=255)
    match_datetime = models.DateTimeField()
    required_players = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.sport} match at {self.location} on {self.match_datetime}"

    @property
    def joined_players_count(self):
        return self.players.count()

    @property
    def slots_remaining(self):
        return self.required_players - self.joined_players_count

class MatchPlayer(models.Model):
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name='players')
    player = models.ForeignKey(User, on_delete=models.CASCADE, related_name='joined_matches')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('match', 'player')

    def __str__(self):
        return f"{self.player.username} joined {self.match.sport} match"
