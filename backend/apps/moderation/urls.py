from django.urls import path

from . import views

app_name = "moderation"
urlpatterns = [
    path("login/", views.login, name="login"),
    path("reports/", views.reports, name="reports"),
    path("reports/<int:report_id>/resolve/", views.resolve_report, name="resolve_report"),
    path("students/", views.students, name="students"),
    path("students/<int:student_id>/suspensions/", views.suspensions, name="suspensions"),
    path(
        "students/<int:student_id>/suspensions/<int:suspension_id>/lift/",
        views.lift_suspension,
        name="lift_suspension",
    ),
    path("listings/", views.listings, name="listings"),
    path("listings/<int:listing_id>/take-down/", views.take_down_listing, name="take_down_listing"),
]
