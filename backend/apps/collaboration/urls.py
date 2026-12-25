"""URL routes for the public collaboration request form."""

from django.urls import path

from apps.collaboration import views

app_name = "collaboration"

urlpatterns = [
    path("", views.collaborate_view, name="form"),
]
