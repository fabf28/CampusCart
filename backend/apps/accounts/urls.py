from django.urls import path

from . import views


# /api/auth/...
urlpatterns = [
    path( "signup/", views.signup, name = "accounts-signup" ),
    path( "verify/", views.verify_email, name = "accounts-verify" ),
    path( "login/", views.login, name = "accounts-login" ),

    path( "resend-verification/", views.resend_verification, name = "accounts-resend" ),
    path( "me/", views.me, name = "accounts-me" ),
]
