# signed tokens for login +email verification,no extra tables needed

from django.core import signing


LOGIN_SALT = "campuscart.login"
VERIFY_SALT = "campuscart.verify"

LOGIN_MAX_AGE = 60 * 60 * 24 * 7    #login lasts 7 days
VERIFY_MAX_AGE = 60 * 60 * 24    # verify link only works for 24h



def make_login_token( user_id, user_type ):
    return signing.dumps( {"uid":user_id, "type":user_type}, salt = LOGIN_SALT )


def read_login_token( token ):
    return signing.loads( token, salt = LOGIN_SALT, max_age = LOGIN_MAX_AGE )



def make_verify_token( user_id ):
    return signing.dumps( {"uid":user_id}, salt = VERIFY_SALT )


def read_verify_token( token ):
    return signing.loads( token, salt = VERIFY_SALT, max_age = VERIFY_MAX_AGE )
