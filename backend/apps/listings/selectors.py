from django.db import connection


def _fetch_all(sql, params=None):
    with connection.cursor() as cur:
        cur.execute(sql, params or [])
        cols = [col[0] for col in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]


def _fetch_one(sql, params=None):
    with connection.cursor() as cur:
        cur.execute(sql, params or [])
        row = cur.fetchone()
        if row is None:
            return None
        cols = [col[0] for col in cur.description]
        return dict(zip(cols, row))


def _normalize_listing_row(row):
    if row.get("price") is not None:
        row["price"] = float(row["price"])
    if row.get("final_price") is not None:
        row["final_price"] = float(row["final_price"])
    if row.get("avg_rating") is not None:
        row["avg_rating"] = round(float(row["avg_rating"]), 1)
    return row


def search_listings(
    q=None,
    category=None,
    condition=None,
    max_price=None,
    preferred_location=None,
    viewer_id=None,
):
    """Search and filter active listings, returning summary rows with thumbnail."""
    clauses = ["l.status = 'active'"]
    params = []

    if q:
        clauses.append("(l.title ILIKE %s OR l.description ILIKE %s)")
        pattern = f"%{q.strip()}%"
        params.extend([pattern, pattern])

    if category:
        clauses.append("l.category = %s")
        params.append(category.strip())

    if condition:
        clauses.append("l.condition = %s")
        params.append(condition.strip())

    if max_price is not None:
        clauses.append("l.price <= %s")
        params.append(max_price)

    if preferred_location:
        clauses.append("l.preferred_location ILIKE %s")
        params.append(f"%{preferred_location.strip()}%")

    where_sql = " AND ".join(clauses)
    if viewer_id is not None:
        saved_expr = (
            "EXISTS (SELECT 1 FROM saves AS sv "
            "WHERE sv.student_id = %s AND sv.listing_id = l.listing_id) AS is_saved"
        )
        select_params = [viewer_id]
    else:
        saved_expr = "false AS is_saved"
        select_params = []

    sql = f"""
        SELECT l.listing_id,
               l.seller_id,
               l.title,
               l.price,
               l.status,
               l.condition,
               l.category,
               l.preferred_location,
               l.date_posted,
               u.fname AS seller_fname,
               u.lname AS seller_lname,
               {saved_expr},
               (
                   SELECT i.image
                   FROM listing_image AS i
                   WHERE i.listing_id = l.listing_id
                   ORDER BY i.image
                   LIMIT 1
               ) AS thumbnail
        FROM listing AS l
        JOIN "user" AS u ON u.user_id = l.seller_id
        WHERE {where_sql}
        ORDER BY l.date_posted DESC, l.listing_id
    """
    rows = _fetch_all(sql, [*select_params, *params])
    return [_normalize_listing_row(row) for row in rows]


def get_listing_detail(listing_id, viewer_id=None):
    """Return full listing details, seller rating, image list, and save status."""
    sql = """
        SELECT l.listing_id,
               l.seller_id,
               l.title,
               l.description,
               l.price,
               l.status,
               l.condition,
               l.category,
               l.preferred_location,
               l.date_posted,
               u.fname AS seller_fname,
               u.lname AS seller_lname,
               r.avg_rating,
               p.user_id AS buyer_id,
               p.final_price,
               p.sold_date
        FROM listing AS l
        JOIN "user" AS u ON u.user_id = l.seller_id
        LEFT JOIN student_rating AS r ON r.user_id = l.seller_id
        LEFT JOIN purchases AS p ON p.listing_id = l.listing_id
        WHERE l.listing_id = %s
    """
    row = _fetch_one(sql, [listing_id])
    if row is None:
        return None

    # Non-active listings are only visible to their seller
    if row["status"] != "active" and row["seller_id"] != viewer_id:
        return None

    _normalize_listing_row(row)

    images = _fetch_all(
        "SELECT image FROM listing_image WHERE listing_id = %s ORDER BY image",
        [listing_id],
    )
    row["images"] = [img["image"] for img in images]
    row["thumbnail"] = row["images"][0] if row["images"] else None

    if viewer_id is not None:
        saved = _fetch_one(
            "SELECT 1 AS saved FROM saves WHERE student_id = %s AND listing_id = %s",
            [viewer_id, listing_id],
        )
        row["is_saved"] = saved is not None
    else:
        row["is_saved"] = False

    return row


def get_my_listings(seller_id):
    """Return all listings created by seller_id, including sale info if sold."""
    sql = """
        SELECT l.listing_id,
               l.seller_id,
               l.title,
               l.price,
               l.status,
               l.condition,
               l.category,
               l.preferred_location,
               l.date_posted,
               p.user_id AS buyer_id,
               bu.fname AS buyer_fname,
               bu.lname AS buyer_lname,
               p.final_price,
               p.sold_date,
               (
                   SELECT i.image
                   FROM listing_image AS i
                   WHERE i.listing_id = l.listing_id
                   ORDER BY i.image
                   LIMIT 1
               ) AS thumbnail
        FROM listing AS l
        LEFT JOIN purchases AS p ON p.listing_id = l.listing_id
        LEFT JOIN "user" AS bu ON bu.user_id = p.user_id
        WHERE l.seller_id = %s
        ORDER BY l.date_posted DESC, l.listing_id
    """
    rows = _fetch_all(sql, [seller_id])
    return [_normalize_listing_row(row) for row in rows]


def get_saved_listings(student_id):
    """Return listings saved by student_id."""
    sql = """
        SELECT l.listing_id,
               l.seller_id,
               l.title,
               l.price,
               l.status,
               l.condition,
               l.category,
               l.preferred_location,
               l.date_posted,
               u.fname AS seller_fname,
               u.lname AS seller_lname,
               (
                   SELECT i.image
                   FROM listing_image AS i
                   WHERE i.listing_id = l.listing_id
                   ORDER BY i.image
                   LIMIT 1
               ) AS thumbnail
        FROM saves AS s
        JOIN listing AS l USING (listing_id)
        JOIN "user" AS u ON u.user_id = l.seller_id
        WHERE s.student_id = %s
        ORDER BY l.title
    """
    rows = _fetch_all(sql, [student_id])
    return [_normalize_listing_row(row) for row in rows]


def get_listing_buyers(listing_id, seller_id):
    """Return students who messaged about this listing (for Mark as Sold picker)."""
    owner = _fetch_one(
        "SELECT seller_id, status FROM listing WHERE listing_id = %s",
        [listing_id],
    )
    if owner is None:
        return None
    if owner["seller_id"] != seller_id:
        return "forbidden"

    messaged = _fetch_all(
        """
        SELECT DISTINCT u.user_id, u.fname, u.lname, true AS messaged
        FROM conversation AS c
        JOIN "user" AS u
          ON u.user_id = CASE WHEN c.user_id1 = %s THEN c.user_id2 ELSE c.user_id1 END
        WHERE c.listing_id = %s
          AND %s IN (c.user_id1, c.user_id2)
        ORDER BY u.fname, u.lname
        """,
        [seller_id, listing_id, seller_id],
    )
    if messaged:
        return messaged

    # Fallback: verified students other than seller so demo works before messages exist
    return _fetch_all(
        """
        SELECT u.user_id, u.fname, u.lname, false AS messaged
        FROM student AS s
        JOIN "user" AS u USING (user_id)
        WHERE s.is_verified = true AND s.user_id <> %s
        ORDER BY u.fname, u.lname
        """,
        [seller_id],
    )
