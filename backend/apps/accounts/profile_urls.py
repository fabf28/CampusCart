from django.urls import path

from . import profile_views


#/api/profiles, /api/reviews, /api/reports
urlpatterns = [
    path( "profiles/me/", profile_views.my_profile, name = "profile-me" ),
    path( "profiles/<int:user_id>/", profile_views.view_profile, name = "profile-view" ),

    path( "reviews/", profile_views.write_review, name = "review-create" ),
    path( "reports/", profile_views.file_report, name = "report-create" ),
]
