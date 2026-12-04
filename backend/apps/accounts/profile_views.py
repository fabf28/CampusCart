# profiles, reviews, reports:the trust half of my part

from django.db import connection, transaction

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .permissions import IsStudent
from .queries import (
    FILE_APP_REPORT_SQL,
    FILE_POST_REPORT_SQL,
    FILE_PROFILE_REPORT_SQL,
    INSERT_REVIEW_SQL,
    IS_STUDENT_SQL,
    LISTING_EXISTS_SQL,
    PROFILE_SQL,
    REVIEWS_FOR_SQL,
    UPDATE_NAME_SQL,
    UPDATE_PROFILE_SQL,
    fetch_all,
    fetch_one,
)
from .serializers import ProfileUpdateSerializer, ReportSerializer, ReviewSerializer



def profile_payload( user_id ):
    profile = fetch_one( PROFILE_SQL, [user_id] )

    if profile is None:
        return None

    rating = profile["avg_rating"]
    profile["avg_rating"] = round( float(rating), 1 ) if rating is not None else None    # null = no reviews yet

    profile["reviews"] = fetch_all( REVIEWS_FOR_SQL, [user_id] )
    return profile




@api_view( ["GET"] )
@permission_classes( [IsAuthenticated] )
def view_profile( request, user_id ):
    profile = profile_payload( user_id )

    if profile is None:
        return Response( {"detail":"Profile not found"}, status = status.HTTP_404_NOT_FOUND )
    return Response( profile )




@api_view( ["GET", "PATCH"] )
@permission_classes( [IsAuthenticated] )
def my_profile( request ):
    me = request.user

    if request.method == "PATCH":
        form = ProfileUpdateSerializer( data = request.data )
        form.is_valid( raise_exception = True )
        data = form.validated_data

        fname = data.get( "fname", me.fname ).strip()
        lname = data.get( "lname", me.lname ).strip()

        if not fname or not lname:
            return Response( {"detail":"Name can't be empty"}, status = status.HTTP_400_BAD_REQUEST )


        #check everything first,then save both together
        with transaction.atomic(), connection.cursor() as cur:
            if "bio" in data:
                cur.execute( UPDATE_PROFILE_SQL, [data["bio"].strip(), me.user_id] )

            if "fname" in data or "lname" in data:
                cur.execute( UPDATE_NAME_SQL, [fname, lname, me.user_id] )

    return Response( profile_payload(me.user_id) )




@api_view( ["POST"] )
@permission_classes( [IsStudent] )
def write_review( request ):
    form = ReviewSerializer( data = request.data )
    form.is_valid( raise_exception = True )
    data = form.validated_data


    if data["subject_id"] == request.user.user_id:
        return Response( {"detail":"You can't review yourself"}, status = status.HTTP_400_BAD_REQUEST )

    # can only review students, not admins
    if not fetch_one( IS_STUDENT_SQL, [data["subject_id"]] ):
        return Response( {"detail":"That student doesn't exist"}, status = status.HTTP_404_NOT_FOUND )


    comment = data.get( "comment", "" ).strip() or None

    with connection.cursor() as cur:
        cur.execute( INSERT_REVIEW_SQL, [request.user.user_id, data["subject_id"], data["rating"], comment] )
        review_id, review_date = cur.fetchone()

    return Response(
        {"review_id":review_id, "review_date":review_date, "message":"Thanks! Your review is posted."},
        status = status.HTTP_201_CREATED,
    )




@api_view( ["POST"] )
@permission_classes( [IsStudent] )
def file_report( request ):
    form = ReportSerializer( data = request.data )
    form.is_valid( raise_exception = True )
    data = form.validated_data

    me = request.user.user_id
    reason = data["reason"].strip()


    #pick the right subtype table
    if data["report_type"] == "profile":
        if data["subject_id"] == me:
            return Response( {"detail":"You can't report your own profile"}, status = status.HTTP_400_BAD_REQUEST )
        if not fetch_one( IS_STUDENT_SQL, [data["subject_id"]] ):
            return Response( {"detail":"That student doesn't exist"}, status = status.HTTP_404_NOT_FOUND )

        sql, params = FILE_PROFILE_REPORT_SQL, [me, reason, data["subject_id"]]

    elif data["report_type"] == "post":
        if not fetch_one( LISTING_EXISTS_SQL, [data["listing_id"]] ):
            return Response( {"detail":"That listing doesn't exist"}, status = status.HTTP_404_NOT_FOUND )

        sql, params = FILE_POST_REPORT_SQL, [me, reason, data["listing_id"]]

    else:
        sql, params = FILE_APP_REPORT_SQL, [me, reason]


    with transaction.atomic(), connection.cursor() as cur:
        cur.execute( sql, params )
        report_id = cur.fetchone()[0]

    return Response(
        {"report_id":report_id, "message":"Thanks, an admin will look at this"},
        status = status.HTTP_201_CREATED,
    )
