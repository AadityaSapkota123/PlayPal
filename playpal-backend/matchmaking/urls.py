from django.urls import path
from .views import MatchListView, MatchCreateView, MatchJoinView, MatchLeaveView, UserMatchesView

urlpatterns = [
    path('', MatchListView.as_view(), name='match-list'),
    path('create/', MatchCreateView.as_view(), name='match-create'),
    path('<int:match_id>/join/', MatchJoinView.as_view(), name='match-join'),
    path('<int:match_id>/leave/', MatchLeaveView.as_view(), name='match-leave'),
    path('my-matches/', UserMatchesView.as_view(), name='user-matches'),
]
