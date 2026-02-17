from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator

class Tournament(models.Model):
    STATUS_CHOICES = (
        ('registration_open', 'Registration Open'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )

    name = models.CharField(max_length=100)
    sport = models.CharField(max_length=50)
    organizer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='organized_tournaments')
    location = models.CharField(max_length=255)
    start_date = models.DateField()
    end_date = models.DateField()
    max_teams = models.PositiveIntegerField(validators=[MinValueValidator(4)])
    registration_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    prize_pool = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    description = models.TextField(blank=True)
    rules = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='registration_open')
    is_approved = models.BooleanField(default=False)  # Admin verification
    winner = models.ForeignKey('Team', on_delete=models.SET_NULL, null=True, blank=True, related_name='won_tournaments')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

class Team(models.Model):
    name = models.CharField(max_length=100)
    captain = models.ForeignKey(User, on_delete=models.CASCADE, related_name='captain_teams')
    players = models.ManyToManyField(User, related_name='joined_teams', blank=True)
    contact_number = models.CharField(max_length=20, blank=True)
    logo = models.ImageField(upload_to='team_logos/', null=True, blank=True)
    player_names = models.TextField(help_text="List names of all players separated by commas", blank=True)
    city = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class Enrollment(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('paid', 'Paid'),
    )

    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='enrollments')
    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name='enrollments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('tournament', 'team')

    def __str__(self):
        return f"{self.team.name} enrolled in {self.tournament.name}"

class TournamentMatch(models.Model):
    tournament = models.ForeignKey(Tournament, on_delete=models.CASCADE, related_name='matches')
    round_name = models.CharField(max_length=50)  # e.g., 'Final', 'Semifinal', 'Round of 16'
    match_number = models.PositiveIntegerField()
    team_a = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True, related_name='matches_a')
    team_b = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True, related_name='matches_b')
    winner = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True, related_name='won_matches')
    score_a = models.IntegerField(default=0)
    score_b = models.IntegerField(default=0)
    match_time = models.DateTimeField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True)
    is_completed = models.BooleanField(default=False)
    next_match = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='previous_matches')

    def __str__(self):
        team_a_name = self.team_a.name if self.team_a else "TBD"
        team_b_name = self.team_b.name if self.team_b else "TBD"
        return f"{self.tournament.name} - {self.round_name}: {team_a_name} vs {team_b_name}"
