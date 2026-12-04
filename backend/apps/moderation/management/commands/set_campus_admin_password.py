from getpass import getpass

from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError
from django.db import connection


class Command(BaseCommand):
    help = "Set the password of an existing CampusCart administrator."

    def add_arguments(self, parser):
        parser.add_argument("email")

    def handle(self, *args, **options):
        email = options["email"].strip().lower()
        password = getpass("New administrator password: ")
        confirmation = getpass("Enter it again: ")
        if password != confirmation:
            raise CommandError("Passwords do not match.")
        if not 12 <= len(password) <= 256 or password.isspace():
            raise CommandError("Use a password between 12 and 256 characters.")

        with connection.cursor() as cursor:
            cursor.execute(
                """
                UPDATE "user" AS u SET password = %s
                FROM admin AS a
                WHERE u.user_id = a.user_id AND u.user_type = 'admin' AND u.email = %s
                """,
                [make_password(password), email],
            )
            if cursor.rowcount != 1:
                raise CommandError("No CampusCart administrator exists with that email.")
        self.stdout.write(self.style.SUCCESS("CampusCart administrator password set."))
