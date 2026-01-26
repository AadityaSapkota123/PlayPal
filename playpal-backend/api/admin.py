from django.contrib import admin
from .models import Turf

@admin.register(Turf)
class TurfAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'is_active', 'is_approved')
    list_filter = ('is_active', 'is_approved')
    search_fields = ('name', 'owner__username')
    actions = ['approve_turfs']

    def approve_turfs(self, request, queryset):
        queryset.update(is_approved=True)
    approve_turfs.short_description = "Mark selected turfs as approved"
