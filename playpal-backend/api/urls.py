from django.urls import path
from . import views
from .views import TurfProfileView, TurfDashboardView, TurfListView, TurfAvailabilityView, BookingCreateView, BookingHistoryView, BookingCancelView, BookingRescheduleView, ManualBookingView

urlpatterns = [
    path('turfs/', TurfListView.as_view(), name='turf-list'),
    path('turfs/<int:turf_id>/availability/', TurfAvailabilityView.as_view(), name='turf-availability'),
    path('bookings/', BookingCreateView.as_view(), name='booking-create'),
    path('bookings/manual/', ManualBookingView.as_view(), name='manual-booking'),
    path('bookings/history/', BookingHistoryView.as_view(), name='booking-history'),
    path('bookings/<int:booking_id>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),
    path('bookings/<int:booking_id>/reschedule/', BookingRescheduleView.as_view(), name='booking-reschedule'),
    path('turf/profile/', TurfProfileView.as_view(), name='turf-profile'),
    path('turf/dashboard/', TurfDashboardView.as_view(), name='turf-dashboard'),
    path('reports/revenue/', views.RevenueReportView.as_view(), name='revenue-report'),
]
