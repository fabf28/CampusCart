REPORTS = """
    SELECT r.report_id, r.reason, r.report_date, r.status, r.filed_by,
           reporter.fname || ' ' || reporter.lname AS reporter_name,
           CASE WHEN pr.report_id IS NOT NULL THEN 'profile'
                WHEN po.report_id IS NOT NULL THEN 'post'
                WHEN ar.report_id IS NOT NULL THEN 'app'
                ELSE 'unknown' END AS report_type,
           pr.subject_id, subject.fname || ' ' || subject.lname AS subject_name,
           po.listing_id, l.title AS listing_title,
           x.action_taken, x.resolved_date,
           moderator.fname || ' ' || moderator.lname AS resolved_by
    FROM report AS r
    JOIN "user" AS reporter ON reporter.user_id = r.filed_by
    LEFT JOIN profile_report AS pr USING (report_id)
    LEFT JOIN "user" AS subject ON subject.user_id = pr.subject_id
    LEFT JOIN post_report AS po USING (report_id)
    LEFT JOIN listing AS l ON l.listing_id = po.listing_id
    LEFT JOIN app_report AS ar USING (report_id)
    LEFT JOIN resolved AS x USING (report_id)
    LEFT JOIN "user" AS moderator ON moderator.user_id = x.user_id
    WHERE (%s = '' OR r.status = %s)
    ORDER BY (r.status = 'open') DESC, r.report_date DESC, r.report_id DESC
    LIMIT %s OFFSET %s
"""

STUDENTS = """
    SELECT s.user_id, s.ucid, s.is_verified, u.fname, u.lname, u.email,
           EXISTS (
               SELECT 1 FROM active_suspension AS a WHERE a.student_id = s.user_id
           ) AS suspended
    FROM student AS s
    JOIN "user" AS u USING (user_id)
    WHERE strpos(lower(concat_ws(' ', u.fname, u.lname, u.email, s.ucid, s.user_id)), %s) > 0
    ORDER BY u.lname, u.fname, s.user_id
    LIMIT %s OFFSET %s
"""

SUSPENSIONS = """
    SELECT s.suspension_id, s.start_date, s.end_date, s.reason, s.admin_id,
           u.fname || ' ' || u.lname AS issued_by,
           CASE WHEN s.start_date > CURRENT_DATE THEN 'scheduled'
                WHEN a.suspension_id IS NOT NULL THEN 'active'
                ELSE 'ended' END AS status
    FROM suspension AS s
    JOIN "user" AS u ON u.user_id = s.admin_id
    LEFT JOIN active_suspension AS a USING (suspension_id)
    WHERE s.student_id = %s
    ORDER BY s.start_date DESC, s.suspension_id DESC
"""

LISTINGS = """
    SELECT l.listing_id, l.title, l.description, l.price, l.status, l.category,
           l.condition, l.preferred_location, l.seller_id,
           u.fname || ' ' || u.lname AS seller_name,
           t.takedown_reason, t.user_id AS taken_down_by
    FROM listing AS l
    JOIN "user" AS u ON u.user_id = l.seller_id
    LEFT JOIN take_downs AS t USING (listing_id)
    WHERE (%s = '' OR l.status = %s)
      AND strpos(lower(concat_ws(' ', l.title, l.category, l.listing_id, u.fname, u.lname)), %s) > 0
    ORDER BY l.date_posted DESC, l.listing_id DESC
    LIMIT %s OFFSET %s
"""
