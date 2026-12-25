"""URL routes for local user authentication."""

from django.urls import path

from apps.users import views

app_name = "users"

urlpatterns = [
    path("", views.account_view, name="account"),
    path("login/", views.login_view, name="login"),
    path("register/", views.register_view, name="register"),
    path("logout/", views.logout_view, name="logout"),
]
