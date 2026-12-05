# signup, verify, login, resend link, who am i

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.core import signing
from django.core.mail import send_mail
from django.db import IntegrityError, connection, transaction
from django.http import HttpResponse
from django.urls import reverse
from django.views.decorators.http import require_GET

from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .queries import (
    EMAIL_TAKEN_SQL,
    LOGIN_SQL,
    SIGNUP_SQL,
    UCID_TAKEN_SQL,
    VERIFY_SQL,
    fetch_one,
)
from .serializers import EmailOnlySerializer, LoginSerializer, SignupSerializer
from .tokens import make_login_token, make_verify_token, read_verify_token



def send_verify_email( request, user_id, email, fname ):
    token = make_verify_token( user_id )
    url = request.build_absolute_uri( reverse("accounts-verify") ) + "?token=" + token

    # goes to their real inbox if gmail is set up in .env,else prints in the terminal
    try:
        send_mail(
            subject = "Welcome to Campus Cart! Verify your email",
            message = f"Hi {fname},\n\nClick this link to verify your UCalgary email:\n{url}\n\nThis link expires in 24 hours.",
            from_email = None,
            recipient_list = [email],
        )

    except Exception as err:
        #if sending fails dont break signup, just print the link so we can still verify
        print( f"Couldn't send the verify email to {email} ({err}). Link: {url}" )

    return url




@api_view( ["POST"] )
@authentication_classes( [] )
@permission_classes( [AllowAny] )
def signup( request ):
    form = SignupSerializer( data = request.data )
    form.is_valid( raise_exception = True )
    data = form.validated_data


    if fetch_one( EMAIL_TAKEN_SQL, [data["email"]] ):
        return Response( {"email":["An account with this email already exists"]}, status = status.HTTP_400_BAD_REQUEST )

    if fetch_one( UCID_TAKEN_SQL, [data["ucid"]] ):
        return Response( {"ucid":["This UCID is already linked to an account"]}, status = status.HTTP_400_BAD_REQUEST )


    # never store the real password,only the hash
    hashed = make_password( data["password"] )

    try:
        with transaction.atomic(), connection.cursor() as cur:
            cur.execute( SIGNUP_SQL, [data["email"], hashed, data["fname"].strip(), data["lname"].strip(), data["ucid"]] )
            user_id = cur.fetchone()[0]
    except IntegrityError:
        return Response( {"detail":"That email or UCID is already registered"}, status = status.HTTP_400_BAD_REQUEST )


    url = send_verify_email( request, user_id, data["email"], data["fname"] )

    body = { "message":"You're in! Check your UCalgary inbox to verify your account.", "user_id":user_id }
    if settings.DEBUG:
        body["verify_url"] = url    #dev only, so we can demo without real email

    return Response( body, status = status.HTTP_201_CREATED )




@require_GET
def verify_email( request ):
    token = request.GET.get( "token", "" )

    try:
        data = read_verify_token( token )
    except signing.SignatureExpired:
        return HttpResponse( "<h2>This link expired.</h2><p>Log in to get a new one.</p>", status = 400 )
    except signing.BadSignature:
        return HttpResponse( "<h2>Invalid verification link.</h2>", status = 400 )


    with connection.cursor() as cur:
        cur.execute( VERIFY_SQL, [data["uid"]] )

    return HttpResponse( "<h2>Email verified!</h2><p>You can go back to Campus Cart and log in.</p>" )




@api_view( ["POST"] )
@authentication_classes( [] )
@permission_classes( [AllowAny] )
def login( request ):
    form = LoginSerializer( data = request.data )
    form.is_valid( raise_exception = True )

    email = form.validated_data["email"]
    password = form.validated_data["password"]

    row = fetch_one( LOGIN_SQL, [email] )


    # same msg either way so ppl cant guess which emails exist
    if row is None or not row["password"] or not check_password( password, row["password"] ):
        return Response( {"detail":"Wrong email or password"}, status = status.HTTP_400_BAD_REQUEST )

    if row["user_type"] == "student" and not row["is_verified"]:
        return Response(
            {"detail":"Please verify your email first", "code":"not_verified"},
            status = status.HTTP_403_FORBIDDEN,
        )

    if row["suspended"]:
        return Response(
            {"detail":"This account is suspended", "code":"suspended"},
            status = status.HTTP_403_FORBIDDEN,
        )


    user = { k: row[k] for k in ("user_id", "user_type", "email", "fname", "lname") }
    return Response( {"token":make_login_token( row["user_id"], row["user_type"] ), "user":user} )




@api_view( ["POST"] )
@authentication_classes( [] )
@permission_classes( [AllowAny] )
def resend_verification( request ):
    form = EmailOnlySerializer( data = request.data )
    form.is_valid( raise_exception = True )
    email = form.validated_data["email"]

    row = fetch_one( LOGIN_SQL, [email] )

    #same reply no matter what,again so ppl cant fish for accounts
    body = { "message":"If that account exists and isn't verified, we sent a new link." }

    if row and row["user_type"] == "student" and not row["is_verified"]:
        url = send_verify_email( request, row["user_id"], row["email"], row["fname"] )
        if settings.DEBUG:
            body["verify_url"] = url

    return Response( body )




@api_view( ["GET"] )
@permission_classes( [IsAuthenticated] )
def me( request ):
    return Response( request.user.to_dict() )
