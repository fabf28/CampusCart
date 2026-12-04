# reads "Authorization: Bearer <token>" on every request so endpoints know whos asking
#teammates:just use request.user.user_id / request.user.is_admin in ur views

from django.core import signing
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed

from .queries import USER_BY_ID_SQL, fetch_one
from .tokens import read_login_token



# the logged in person, built from our own "user" + student tables
class CampusUser:

    is_authenticated = True
    is_anonymous = False


    def __init__( self, row ):
        self.user_id = row["user_id"]
        self.user_type = row["user_type"]
        self.email = row["email"]
        self.fname = row["fname"]
        self.lname = row["lname"]

        self.ucid = row.get("ucid")
        self.is_verified = bool( row.get("is_verified") )
        self.is_suspended = bool( row.get("suspended") )


    @property
    def is_admin( self ):
        return self.user_type == "admin"

    @property
    def is_student( self ):
        return self.user_type == "student"


    def to_dict( self ):
        return {
            "user_id":self.user_id,
            "user_type":self.user_type,
            "email":self.email,
            "fname":self.fname,
            "lname":self.lname,
            "ucid":self.ucid,
        }



def load_user( user_id ):
    row = fetch_one( USER_BY_ID_SQL, [user_id] )
    return CampusUser(row) if row else None




class CampusTokenAuthentication( BaseAuthentication ):

    def authenticate( self, request ):
        parts = get_authorization_header( request ).split()

        if not parts or parts[0].lower() != b"bearer":
            return None    # no token,request just stays anonymous

        if len( parts ) != 2:
            raise AuthenticationFailed( "Bad Authorization header" )


        try:
            data = read_login_token( parts[1].decode() )
        except signing.SignatureExpired:
            raise AuthenticationFailed( "Session expired, please log in again" )
        except signing.BadSignature:
            raise AuthenticationFailed( "Invalid token" )


        user = load_user( data["uid"] )

        if user is None:
            raise AuthenticationFailed( "User not found" )

        #got suspended after logging in? kick them out
        if user.is_suspended:
            raise AuthenticationFailed( "This account is suspended" )

        return ( user, None )


    def authenticate_header( self, request ):
        return "Bearer"
