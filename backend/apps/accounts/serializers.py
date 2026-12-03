# checks the form data before anything touches the db

import re

from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers



class SignupSerializer( serializers.Serializer ):
    fname = serializers.CharField( max_length = 100 )
    lname = serializers.CharField( max_length = 100 )
    email = serializers.EmailField()
    ucid = serializers.CharField()
    password = serializers.CharField( write_only = True )


    def validate_email( self, value ):
        value = value.strip().lower()

        #ucalgary only
        if not value.endswith( "@ucalgary.ca" ):
            raise serializers.ValidationError( "Campus Cart is UCalgary only. Please use your @ucalgary.ca email" )
        return value


    def validate_ucid( self, value ):
        value = value.strip()

        if not re.fullmatch( r"\d{8}", value ):
            raise serializers.ValidationError( "UCID must be 8 digits" )
        return value


    def validate_password( self, value ):
        # djangos built in rules: 8+ chars,not too common, not all numbers
        try:
            password_validation.validate_password( value )
        except DjangoValidationError as err:
            raise serializers.ValidationError( list(err.messages) )
        return value




class LoginSerializer( serializers.Serializer ):
    email = serializers.EmailField()
    password = serializers.CharField( write_only = True )

    def validate_email( self, value ):
        return value.strip().lower()



class EmailOnlySerializer( serializers.Serializer ):
    email = serializers.EmailField()

    def validate_email( self, value ):
        return value.strip().lower()




class ProfileUpdateSerializer( serializers.Serializer ):
    fname = serializers.CharField( max_length = 100, required = False )
    lname = serializers.CharField( max_length = 100, required = False )
    bio = serializers.CharField( max_length = 500, required = False, allow_blank = True )



class ReviewSerializer( serializers.Serializer ):
    subject_id = serializers.IntegerField()
    rating = serializers.IntegerField( min_value = 1, max_value = 5 )
    comment = serializers.CharField( max_length = 500, required = False, allow_blank = True )




class ReportSerializer( serializers.Serializer ):
    REPORT_TYPES = ( "profile", "post", "app" )

    report_type = serializers.ChoiceField( choices = REPORT_TYPES )
    #blank or missing reason gets our own msg
    REASON_MSG = "Tell us what went wrong so we can look into it"
    reason = serializers.CharField( max_length = 500, error_messages = {"blank":REASON_MSG, "required":REASON_MSG} )
    subject_id = serializers.IntegerField( required = False )    # who,for profile reports
    listing_id = serializers.IntegerField( required = False )    #which listing, for post reports


    def validate( self, data ):
        if not data["reason"].strip():
            raise serializers.ValidationError( {"reason":[self.REASON_MSG]} )

        if data["report_type"] == "profile" and "subject_id" not in data:
            raise serializers.ValidationError( {"subject_id":["Which profile are you reporting?"]} )

        if data["report_type"] == "post" and "listing_id" not in data:
            raise serializers.ValidationError( {"listing_id":["Which listing are you reporting?"]} )

        return data
