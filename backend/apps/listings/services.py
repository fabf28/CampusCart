import os
import uuid
from pathlib import Path

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import DatabaseError, connection, transaction


def _save_image_files(listing_id, files):
    """Save uploaded image files under MEDIA_ROOT/listings/<listing_id>/ and insert rows."""
    if not files:
        return []

    rel_dir = Path("listings") / str(listing_id)
    target_dir = Path(settings.MEDIA_ROOT) / rel_dir
    target_dir.mkdir(parents=True, exist_ok=True)
    storage = FileSystemStorage(location=str(target_dir))

    saved_paths = []
    with connection.cursor() as cur:
        for upload in files:
            ext = os.path.splitext(upload.name or "")[1].lower() or ".jpg"
            filename = f"{uuid.uuid4().hex}{ext}"
            storage.save(filename, upload)
            image_url = f"{settings.MEDIA_URL.rstrip('/')}/listings/{listing_id}/{filename}"
            cur.execute(
                """
                INSERT INTO listing_image (listing_id, image)
                VALUES (%s, %s)
                ON CONFLICT DO NOTHING
                """,
                [listing_id, image_url],
            )
            saved_paths.append(image_url)

    return saved_paths


def create_listing(seller_id, data, files=None):
    """Create a listing and any uploaded images inside a transaction."""
    preferred_location = (data.get("preferred_location") or "").strip() or None

    with transaction.atomic():
        with connection.cursor() as cur:
            cur.execute(
                """
                INSERT INTO listing (
                    seller_id, title, price, description, condition, category, preferred_location
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING listing_id
                """,
                [
                    seller_id,
                    data["title"],
                    data["price"],
                    data["description"],
                    data["condition"],
                    data["category"],
                    preferred_location,
                ],
            )
            listing_id = cur.fetchone()[0]

        _save_image_files(listing_id, files)

    return listing_id


def update_listing(listing_id, seller_id, data, files=None):
    """Update an active listing owned by seller_id, plus add/remove images."""
    updates = []
    params = []

    for field in ("title", "price", "description", "condition", "category"):
        if field in data:
            updates.append(f"{field} = %s")
            params.append(data[field])

    if "preferred_location" in data:
        loc = (data["preferred_location"] or "").strip() or None
        updates.append("preferred_location = %s")
        params.append(loc)

    remove_images = data.get("remove_images") or []

    with transaction.atomic():
        with connection.cursor() as cur:
            cur.execute(
                "SELECT seller_id, status FROM listing WHERE listing_id = %s",
                [listing_id],
            )
            row = cur.fetchone()
            if row is None:
                return "not_found"
            if row[0] != seller_id:
                return "forbidden"
            if row[1] != "active":
                return "not_active"

            if updates:
                set_sql = ", ".join(updates)
                cur.execute(
                    f"""
                    UPDATE listing
                    SET {set_sql}
                    WHERE listing_id = %s AND seller_id = %s AND status = 'active'
                    """,
                    [*params, listing_id, seller_id],
                )

            for image_path in remove_images:
                cur.execute(
                    """
                    DELETE FROM listing_image AS i
                    USING listing AS l
                    WHERE l.listing_id = i.listing_id
                      AND l.listing_id = %s
                      AND l.seller_id = %s
                      AND l.status = 'active'
                      AND i.image = %s
                    """,
                    [listing_id, seller_id, image_path],
                )

        _save_image_files(listing_id, files)

    return "ok"


def withdraw_listing(listing_id, seller_id):
    """Mark an active listing as withdrawn (deleted from public listings)."""
    with connection.cursor() as cur:
        cur.execute(
            "SELECT seller_id, status FROM listing WHERE listing_id = %s",
            [listing_id],
        )
        row = cur.fetchone()
        if row is None:
            return "not_found"
        if row[0] != seller_id:
            return "forbidden"
        if row[1] != "active":
            return "not_active"

        cur.execute(
            """
            UPDATE listing
            SET status = 'withdrawn'
            WHERE listing_id = %s AND seller_id = %s AND status = 'active'
            RETURNING listing_id
            """,
            [listing_id, seller_id],
        )
        return "ok"


def mark_listing_sold(listing_id, seller_id, buyer_id, final_price):
    """Record a sale via the PostgreSQL stored procedure record_sale."""
    try:
        with transaction.atomic(), connection.cursor() as cur:
            cur.execute(
                "CALL record_sale(%s, %s, %s, %s)",
                [listing_id, seller_id, buyer_id, final_price],
            )
    except DatabaseError as exc:
        msg = str(exc).splitlines()[0]
        raise ValueError(msg) from exc


def save_listing(student_id, listing_id):
    """Save an active listing to student_id's saved list."""
    with connection.cursor() as cur:
        cur.execute(
            "SELECT status FROM listing WHERE listing_id = %s",
            [listing_id],
        )
        row = cur.fetchone()
        if row is None:
            return "not_found"
        if row[0] != "active":
            return "not_active"

        cur.execute(
            """
            INSERT INTO saves (student_id, listing_id)
            VALUES (%s, %s)
            ON CONFLICT DO NOTHING
            """,
            [student_id, listing_id],
        )
    return "ok"


def unsave_listing(student_id, listing_id):
    """Remove a listing from student_id's saved list."""
    with connection.cursor() as cur:
        cur.execute(
            "DELETE FROM saves WHERE student_id = %s AND listing_id = %s",
            [student_id, listing_id],
        )
