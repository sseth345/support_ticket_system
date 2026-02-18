from django.urls import path
from . import views

urlpatterns = [
    path("tickets/", views.ticket_list),
    path("tickets/stats/", views.ticket_stats),
    path("tickets/classify/", views.classify_ticket_view),
    path("tickets/<int:pk>/", views.ticket_detail),
]
