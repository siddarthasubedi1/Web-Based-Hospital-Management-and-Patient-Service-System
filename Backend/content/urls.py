from django.urls import path

from . import views

urlpatterns = [
    path("posts/", views.Posts.as_view()),
    path("services/", views.Services.as_view()),
    path("service-requests/", views.RequestService.as_view()),
    path("jobs/", views.Jobs.as_view()),
    path("applications/", views.Apply.as_view()),
    path("testimonials/", views.Testimonials.as_view()),
]
