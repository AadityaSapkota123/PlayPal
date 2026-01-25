from rest_framework import status, permissions
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Avg, Count
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal
from .models import Turf, Booking
from .serializers import TurfSerializer, BookingSerializer
from notifications.models import Notification

class TurfListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        # Show all approved and active turfs
        turfs = Turf.objects.filter(
            is_approved=True, 
            is_active=True
        )
        serializer = TurfSerializer(turfs, many=True)
        return Response(serializer.data)

class TurfAvailabilityView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, turf_id):
        date_str = request.query_params.get('date')
        if not date_str:
            return Response({'detail': 'Date is required.'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Try to parse date
            date = timezone.datetime.strptime(date_str, '%Y-%m-%d').date()
        except ValueError:
            return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        # Get all confirmed bookings for that date
        bookings = Booking.objects.filter(
            turf_id=turf_id,
            status='confirmed',
            start_time__date=date
        ).order_by('start_time')

        # Define default working hours (06:00 to 22:00)
        start_hour = 6
        end_hour = 22
        
        available_slots = []
        for hour in range(start_hour, end_hour):
            # Combine date and time to create a slot start
            slot_start = timezone.make_aware(timezone.datetime.combine(date, timezone.datetime.min.time().replace(hour=hour)))
            slot_end = slot_start + timedelta(hours=1)
            
            # A slot is booked if any booking overlaps with it
            is_booked = any(
                b.start_time < slot_end and b.end_time > slot_start
                for b in bookings
            )
            
            if not is_booked:
                available_slots.append({
                    'start_time': slot_start.isoformat(),
                    'end_time': slot_end.isoformat()
                })

        return Response(available_slots)

class BookingCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = BookingSerializer(data=request.data)
        if serializer.is_valid():
            turf = serializer.validated_data['turf']
            start_time = serializer.validated_data['start_time']
            end_time = serializer.validated_data['end_time']

            if start_time >= end_time:
                return Response({'detail': 'End time must be after start time.'}, status=status.HTTP_400_BAD_REQUEST)
            
            if start_time < timezone.now():
                return Response({'detail': 'Cannot book in the past.'}, status=status.HTTP_400_BAD_REQUEST)

            # Check for overlaps
            overlapping_bookings = Booking.objects.filter(
                turf=turf,
                status='confirmed',
                start_time__lt=end_time,
                end_time__gt=start_time
            )

            if overlapping_bookings.exists():
                return Response({'detail': 'This time slot is already booked.'}, status=status.HTTP_400_BAD_REQUEST)

            duration = (end_time - start_time).total_seconds() / 3600
            total_price = turf.price_per_hour * Decimal(duration)

            serializer.save(user=request.user, total_price=total_price, status='pending')
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ManualBookingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        # Only turf owners can make manual bookings for their own turf
        turf = get_object_or_404(Turf, owner=request.user)
        
        start_time_str = request.data.get('start_time')
        end_time_str = request.data.get('end_time')
        customer_name = request.data.get('customer_name', 'Manual Booking')

        if not start_time_str or not end_time_str:
            return Response({'detail': 'Start time and end time are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            start_time = timezone.make_aware(timezone.datetime.fromisoformat(start_time_str))
            end_time = timezone.make_aware(timezone.datetime.fromisoformat(end_time_str))
        except ValueError:
            return Response({'detail': 'Invalid datetime format.'}, status=status.HTTP_400_BAD_REQUEST)

        if start_time >= end_time:
            return Response({'detail': 'End time must be after start time.'}, status=status.HTTP_400_BAD_REQUEST)

        # Check for overlaps
        overlapping_bookings = Booking.objects.filter(
            turf=turf,
            status='confirmed',
            start_time__lt=end_time,
            end_time__gt=start_time
        )

        if overlapping_bookings.exists():
            return Response({'detail': 'This time slot is already booked.'}, status=status.HTTP_400_BAD_REQUEST)

        duration = (end_time - start_time).total_seconds() / 3600
        total_price = turf.price_per_hour * Decimal(duration)

        # Create booking for the owner themselves or a placeholder user
        booking = Booking.objects.create(
            turf=turf,
            user=request.user, # Owner is the user for manual bookings
            start_time=start_time,
            end_time=end_time,
            total_price=total_price,
            status='confirmed' # Manual bookings are auto-confirmed
        )

        # We can store customer name in a description or similar if we had it, 
        # but for now let's just mark it.
        
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)

class BookingHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if hasattr(request.user, 'profile') and request.user.profile.role == 'turf_owner':
            bookings = Booking.objects.filter(turf__owner=request.user)
        else:
            bookings = Booking.objects.filter(user=request.user)
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

class BookingCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, booking_id):
        booking = get_object_or_404(Booking, id=booking_id)
        is_owner = booking.turf.owner == request.user
        is_player = booking.user == request.user

        if not is_player and not is_owner:
            return Response({'detail': 'You do not have permission to cancel this booking.'}, status=status.HTTP_403_FORBIDDEN)
        
        # Validation: No cancellation within 2 hours of start time for PLAYERS
        # Owners can cancel at any time
        if is_player and not is_owner:
            if timezone.now() > (booking.start_time - timedelta(hours=2)):
                return Response({'detail': 'Cannot cancel within 2 hours of booking start time.'}, status=status.HTTP_400_BAD_REQUEST)

        if booking.status == 'cancelled':
            return Response({'detail': 'Booking is already cancelled.'}, status=status.HTTP_400_BAD_REQUEST)

        booking.status = 'cancelled'
        booking.save()

        # Notify the other party
        if is_owner:
            # Notify Player that owner cancelled
            Notification.objects.create(
                user=booking.user,
                notification_type='booking_cancelled',
                title='Booking Cancelled by Venue',
                message=f'Your booking for {booking.turf.name} on {booking.start_time.date()} has been cancelled by the owner.',
                link='/dashboard/player'
            )
        else:
            # Notify Owner that player cancelled
            Notification.objects.create(
                user=booking.turf.owner,
                notification_type='booking_cancelled',
                title='Booking Cancelled by Player',
                message=f'The booking for {booking.turf.name} on {booking.start_time.date()} has been cancelled by {request.user.username}.',
                link='/dashboard/turf'
            )

        return Response(BookingSerializer(booking).data)

class BookingRescheduleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, booking_id):
        booking = get_object_or_404(Booking, id=booking_id)
        
        if booking.user != request.user:
            return Response({'detail': 'Only the player can reschedule their booking.'}, status=status.HTTP_403_FORBIDDEN)
            
        # Validation: No reschedule within 2 hours
        if timezone.now() > (booking.start_time - timedelta(hours=2)):
             return Response({'detail': 'Cannot reschedule within 2 hours of booking start time.'}, status=status.HTTP_400_BAD_REQUEST)

        start_time_str = request.data.get('start_time')
        end_time_str = request.data.get('end_time')
        
        if not start_time_str or not end_time_str:
            return Response({'detail': 'New start_time and end_time are required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            # Handle ISO format strings
            new_start = timezone.datetime.fromisoformat(start_time_str.replace('Z', '+00:00'))
            new_end = timezone.datetime.fromisoformat(end_time_str.replace('Z', '+00:00'))
            
            # Ensure timezone awareness if not provided
            if timezone.is_naive(new_start):
                new_start = timezone.make_aware(new_start)
            if timezone.is_naive(new_end):
                new_end = timezone.make_aware(new_end)
                
        except ValueError:
            return Response({'detail': 'Invalid datetime format.'}, status=status.HTTP_400_BAD_REQUEST)

        if new_start >= new_end:
            return Response({'detail': 'End time must be after start time.'}, status=status.HTTP_400_BAD_REQUEST)
            
        # Check for overlaps (excluding the current booking)
        overlapping_bookings = Booking.objects.filter(
            turf=booking.turf,
            status='confirmed',
            start_time__lt=new_end,
            end_time__gt=new_start
        ).exclude(id=booking.id)

        if overlapping_bookings.exists():
            return Response({'detail': 'The new time slot is already booked.'}, status=status.HTTP_400_BAD_REQUEST)
            
        booking.start_time = new_start
        booking.end_time = new_end
        
        # Recalculate price
        duration = (new_end - new_start).total_seconds() / 3600
        booking.total_price = booking.turf.price_per_hour * Decimal(duration)
        booking.save()
        
        return Response(BookingSerializer(booking).data)

class IsTurfOwner(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and hasattr(request.user, 'profile') and request.user.profile.role == 'turf_owner' and request.user.profile.is_kyc_verified

class RevenueReportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        role = request.user.profile.role if hasattr(request.user, 'profile') else 'player'
        
        if role == 'turf_owner':
            # Revenue from turf bookings
            revenue_data = Booking.objects.filter(
                turf__owner=request.user,
                status='confirmed'
            ).annotate(
                month=TruncMonth('start_time')
            ).values('month').annotate(
                total_revenue=Sum('total_price'),
                booking_count=Count('id')
            ).order_by('month')
            
            return Response(revenue_data)
            
        elif role == 'host':
            # Revenue from tournament registration fees
            from tournaments.models import Enrollment
            revenue_data = Enrollment.objects.filter(
                tournament__organizer=request.user,
                status='paid'
            ).annotate(
                month=TruncMonth('created_at')
            ).values('month').annotate(
                total_revenue=Sum('tournament__registration_fee'),
                enrollment_count=Count('id')
            ).order_by('month')
            
            return Response(revenue_data)
            
        return Response({"detail": "Not authorized for reports."}, status=status.HTTP_403_FORBIDDEN)

class TurfProfileView(APIView):
    permission_classes = [IsTurfOwner]

    def get(self, request):
        # Use get_or_create to ensure verified owners have a turf record
        turf, created = Turf.objects.get_or_create(
            owner=request.user,
            defaults={'name': request.user.profile.turf_name or f"{request.user.username}'s Turf"}
        )
        serializer = TurfSerializer(turf)
        return Response(serializer.data)

    def post(self, request):
        # Create or Update
        turf, created = Turf.objects.get_or_create(owner=request.user)
        serializer = TurfSerializer(turf, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TurfDashboardView(APIView):
    permission_classes = [IsTurfOwner]

    def get(self, request):
        turf = get_object_or_404(Turf, owner=request.user)
        
        # Calculate Income
        total_income = Booking.objects.filter(
            turf=turf, 
            status='confirmed'
        ).aggregate(Sum('total_price'))['total_price__sum'] or 0.00

        # Daily Average (Last 30 days)
        last_30_days = timezone.now() - timedelta(days=30)
        daily_income = Booking.objects.filter(
            turf=turf,
            status='confirmed',
            created_at__gte=last_30_days
        ).aggregate(total=Sum('total_price'))['total'] or 0.00
        daily_average = daily_income / 30

        # Monthly Income Graph Data
        monthly_stats = Booking.objects.filter(
            turf=turf,
            status='confirmed'
        ).annotate(month=TruncMonth('created_at')) \
         .values('month') \
         .annotate(income=Sum('total_price')) \
         .order_by('month')

        monthly_income_data = [
            {'month': stat['month'].strftime('%b %Y'), 'income': float(stat['income'])}
            for stat in monthly_stats
        ]

        return Response({
            'total_income': float(total_income),
            'daily_average': float(daily_average),
            'monthly_income_graph': monthly_income_data,
            'total_bookings': turf.bookings.count(),
            'active_bookings': turf.bookings.filter(status='confirmed').count()
        })
