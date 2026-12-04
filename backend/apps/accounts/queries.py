#all the raw sql for my part, same queries as our progress report

from django.db import connection



def fetch_all( sql, params ):
    with connection.cursor() as cur:
        cur.execute( sql, params )
        cols = [ col[0] for col in cur.description ]

        return [ dict( zip(cols, row) ) for row in cur.fetchall() ]



def fetch_one( sql, params ):
    with connection.cursor() as cur:
        cur.execute( sql, params )
        row = cur.fetchone()

        if row is None:
            return None

        cols = [ col[0] for col in cur.description ]
        return dict( zip(cols, row) )




# login lookup:password hash, verified flag + if theres an active suspension
LOGIN_SQL = """
SELECT u.user_id, u.user_type, u.email, u.password, u.fname, u.lname, s.is_verified,
       EXISTS (SELECT 1 FROM active_suspension AS x WHERE x.student_id = u.user_id) AS suspended
FROM "user" AS u LEFT JOIN student AS s USING (user_id)
WHERE u.email = %s
"""


#same thing but by id,used on every request
USER_BY_ID_SQL = """
SELECT u.user_id, u.user_type, u.email, u.fname, u.lname, s.ucid, s.is_verified,
       EXISTS (SELECT 1 FROM active_suspension AS x WHERE x.student_id = u.user_id) AS suspended
FROM "user" AS u LEFT JOIN student AS s USING (user_id)
WHERE u.user_id = %s
"""


# signup: one statement makes the user, profile and student rows together
SIGNUP_SQL = """
WITH account AS (
    INSERT INTO "user" (user_type, email, password, fname, lname)
    VALUES ('student', %s, %s, %s, %s)
    RETURNING user_id
), account_profile AS (
    INSERT INTO profile (user_id)
    SELECT user_id FROM account
    RETURNING user_id
)
INSERT INTO student (user_id, ucid)
SELECT user_id, %s FROM account_profile
RETURNING user_id
"""


VERIFY_SQL = "UPDATE student SET is_verified = true WHERE user_id = %s"

EMAIL_TAKEN_SQL = 'SELECT 1 FROM "user" WHERE email = %s'
UCID_TAKEN_SQL = "SELECT 1 FROM student WHERE ucid = %s"




#profiles (suspended = shows on their status pill)
PROFILE_SQL = """
SELECT p.user_id, u.fname, u.lname, u.user_type, p.bio, p.profile_picture, s.avg_rating,
       EXISTS (SELECT 1 FROM active_suspension AS x WHERE x.student_id = p.user_id) AS suspended
FROM profile AS p JOIN "user" AS u USING (user_id)
LEFT JOIN student_rating AS s USING (user_id)
WHERE p.user_id = %s
"""

UPDATE_PROFILE_SQL = "UPDATE profile SET bio = %s WHERE user_id = %s"
UPDATE_NAME_SQL = 'UPDATE "user" SET fname = %s, lname = %s WHERE user_id = %s'


# reviews
REVIEWS_FOR_SQL = """
SELECT r.review_id, r.author_id, a.fname AS author_fname, a.lname AS author_lname,
       r.rating, r.comment, r.review_date
FROM review AS r JOIN "user" AS a ON a.user_id = r.author_id
WHERE r.subject_id = %s
ORDER BY r.review_date DESC
"""

INSERT_REVIEW_SQL = """
INSERT INTO review (author_id, subject_id, rating, comment)
VALUES (%s, %s, %s, %s)
RETURNING review_id, review_date
"""


IS_STUDENT_SQL = "SELECT 1 FROM student WHERE user_id = %s"
LISTING_EXISTS_SQL = "SELECT 1 FROM listing WHERE listing_id = %s"




# reports: one statement adds the report row+ its subtype row (profile/post/app)
FILE_PROFILE_REPORT_SQL = """
WITH filed AS (
    INSERT INTO report (filed_by, reason) VALUES (%s, %s) RETURNING report_id
)
INSERT INTO profile_report (report_id, subject_id)
SELECT report_id, %s FROM filed
RETURNING report_id
"""

FILE_POST_REPORT_SQL = """
WITH filed AS (
    INSERT INTO report (filed_by, reason) VALUES (%s, %s) RETURNING report_id
)
INSERT INTO post_report (report_id, listing_id)
SELECT report_id, %s FROM filed
RETURNING report_id
"""

FILE_APP_REPORT_SQL = """
WITH filed AS (
    INSERT INTO report (filed_by, reason) VALUES (%s, %s) RETURNING report_id
)
INSERT INTO app_report (report_id)
SELECT report_id FROM filed
RETURNING report_id
"""
