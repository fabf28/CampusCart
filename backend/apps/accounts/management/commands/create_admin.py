# makes an admin account: python manage.py create_admin you@ucalgary.ca First Last

from getpass import getpass

from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction



#same idea as signup but makes an admin row instead of a student row
ADMIN_SQL = """
WITH account AS (
    INSERT INTO "user" (user_type, email, password, fname, lname)
    VALUES ('admin', %s, %s, %s, %s)
    RETURNING user_id
), account_profile AS (
    INSERT INTO profile (user_id) SELECT user_id FROM account RETURNING user_id
)
INSERT INTO admin (user_id, access_level)
SELECT user_id, 'moderator' FROM account_profile
RETURNING user_id
"""



class Command( BaseCommand ):
    help = "Create a Campus Cart admin account"


    def add_arguments( self, parser ):
        parser.add_argument( "email" )
        parser.add_argument( "fname" )
        parser.add_argument( "lname" )


    def handle( self, *args, **opts ):
        password = getpass( "Password for the admin: " )

        if len( password ) < 8:
            raise CommandError( "Password needs 8+ characters" )


        with transaction.atomic(), connection.cursor() as cur:
            cur.execute( ADMIN_SQL, [opts["email"].strip().lower(), make_password(password), opts["fname"], opts["lname"]] )
            user_id = cur.fetchone()[0]

        self.stdout.write( self.style.SUCCESS( f"Admin created with user_id {user_id}" ) )
