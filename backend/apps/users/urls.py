from django.urls import path

from . import views

urlpatterns = [
    path("auth/csrf", views.CsrfCookieView.as_view(), name="csrf"),
    path("auth/signup", views.SignupView.as_view(), name="signup"),
    path("auth/login", views.LoginView.as_view(), name="login"),
    path("auth/logout", views.LogoutView.as_view(), name="logout"),
    path("auth/me", views.MeView.as_view(), name="me"),
    path("auth/me/preferences", views.UserPreferenceView.as_view(), name="me-preferences"),
    path("host/applications", views.HostApplicationView.as_view(), name="host-applications"),
]
