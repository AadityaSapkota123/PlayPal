from django.contrib import admin
from .models import Tournament, Team, Enrollment, TournamentMatch

@admin.register(Tournament)
class TournamentAdmin(admin.ModelAdmin):
    list_display = ('name', 'sport', 'organizer', 'is_approved', 'status', 'created_at')
    list_filter = ('is_approved', 'status', 'sport')
    search_fields = ('name', 'organizer__username', 'location')
    actions = ['approve_tournaments']

    def approve_tournaments(self, request, queryset):
        queryset.update(is_approved=True)
    approve_tournaments.short_description = "Approve selected tournaments"

    # Grouping for specific management in admin index
    def get_queryset(self, request):
        return super().get_queryset(request)

@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('name', 'captain', 'created_at')
    search_fields = ('name', 'captain__username')

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ('team', 'tournament', 'status', 'enrolled_at')
    list_filter = ('status', 'tournament')
    search_fields = ('team__name', 'tournament__name')

@admin.register(TournamentMatch)
class TournamentMatchAdmin(admin.ModelAdmin):
    list_display = ('tournament', 'round_name', 'match_number', 'team_a', 'team_b', 'is_completed')
    list_filter = ('tournament', 'is_completed', 'round_name')
