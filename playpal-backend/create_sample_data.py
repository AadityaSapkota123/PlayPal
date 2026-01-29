from django.contrib.auth.models import User
from api.models import Turf
from accounts.models import UserProfile
from matchmaking.models import Match
from django.utils import timezone
from datetime import timedelta

# Function to create or update user with profile
def setup_user(username, email, role, kyc=True):
    user, created = User.objects.get_or_create(username=username, defaults={'email': email})
    if created:
        user.set_password('password123')
        user.save()
    UserProfile.objects.get_or_create(user=user, defaults={'role': role, 'is_kyc_verified': kyc})
    return user

# Setup Admin
admin_user, created = User.objects.get_or_create(username='admin', defaults={'email': 'admin@example.com'})
if created or not admin_user.is_superuser:
    admin_user.set_password('admin@123')
    admin_user.is_superuser = True
    admin_user.is_staff = True
    admin_user.save()
    print("Admin user setup completed.")

# Setup owners and turfs
owners_data = [
    ('owner1', 'owner1@example.com', 'Duwal Futsal', 'Pepsicola Townplanning', 1000.00),
    ('owner2', 'owner2@example.com', 'Easy Futsal', 'Stadium Road', 1200.00),
    ('owner3', 'owner3@example.com', 'BG Brothers Futsal', 'Jadibuti', 1100.00),
]

for username, email, turf_name, loc, price in owners_data:
    owner = setup_user(username, email, 'turf_owner')
    Turf.objects.get_or_create(
        owner=owner,
        name=turf_name,
        defaults={
            'location': loc,
            'price_per_hour': price,
            'description': f'Premium facility at {loc}',
            'is_approved': True,
            'is_active': True
        }
    )

from tournaments.models import Tournament, Team, Enrollment
from django.utils import timezone
from datetime import timedelta

# Setup player and match
player = setup_user('player1', 'player1@example.com', 'player')
host = setup_user('host1', 'host1@example.com', 'host')

turf = Turf.objects.first()
if turf:
    Match.objects.get_or_create(
        created_by=player,
        sport='Football',
        location=turf.location,
        match_datetime=timezone.now() + timedelta(days=2),
        defaults={
            'skill_level': 'Intermediate',
            'required_players': 10,
            'status': 'open'
        }
    )

# Setup sample tournament
tournament, created = Tournament.objects.get_or_create(
    name='Kathmandu Futsal Cup 2025',
    organizer=host,
    defaults={
        'sport': 'Football',
        'location': 'Duwal Futsal, Pepsicola',
        'start_date': (timezone.now() + timedelta(days=10)).date(),
        'end_date': (timezone.now() + timedelta(days=12)).date(),
        'max_teams': 8,
        'registration_fee': 5000.00,
        'prize_pool': 25000.00,
        'description': 'The biggest futsal event of the year!',
        'status': 'registration_open',
        'is_approved': True
    }
)

# Setup some teams and enroll them
for i in range(1, 5):
    team_user = setup_user(f'captain{i}', f'captain{i}@example.com', 'player')
    team, _ = Team.objects.get_or_create(
        name=f'Team Warriors {i}',
        captain=team_user,
        defaults={
            'contact_number': f'980000000{i}',
            'player_names': f'Player A{i}, Player B{i}, Player C{i}'
        }
    )
    Enrollment.objects.get_or_create(
        tournament=tournament,
        team=team,
        defaults={'status': 'approved'}
    )

print("Sample data setup completed successfully (including tournaments)!")
