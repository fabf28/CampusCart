from django.db import DatabaseError, connection, transaction


def start_conversation(starter_id, recipient_id, listing_id=None, initial_content=""):
    """Find or create a conversation between two students, optionally sending a first message."""
    if starter_id == recipient_id:
        raise ValueError("You cannot start a conversation with yourself.")

    with transaction.atomic(), connection.cursor() as cur:
        cur.execute("SELECT 1 FROM student WHERE user_id = %s", [recipient_id])
        if cur.fetchone() is None:
            raise LookupError("Recipient student not found.")

        if listing_id is not None:
            cur.execute("SELECT seller_id FROM listing WHERE listing_id = %s", [listing_id])
            listing_row = cur.fetchone()
            if listing_row is None:
                raise LookupError("Listing not found.")

        # Reuse existing thread between these two students for this listing
        cur.execute(
            """
            SELECT conversation_id
            FROM conversation
            WHERE ((user_id1 = %s AND user_id2 = %s) OR (user_id1 = %s AND user_id2 = %s))
              AND listing_id IS NOT DISTINCT FROM %s
            ORDER BY conversation_id
            LIMIT 1
            """,
            [starter_id, recipient_id, recipient_id, starter_id, listing_id],
        )
        existing = cur.fetchone()

        if existing is not None:
            conversation_id = existing[0]
        else:
            if listing_id is not None:
                cur.execute("SELECT seller_id FROM listing WHERE listing_id = %s", [listing_id])
                seller_row = cur.fetchone()
                if seller_row and seller_row[0] == starter_id:
                    raise ValueError("Sellers cannot start a conversation on their own listing.")

            cur.execute(
                """
                INSERT INTO conversation (user_id1, user_id2, listing_id)
                VALUES (%s, %s, %s)
                RETURNING conversation_id
                """,
                [starter_id, recipient_id, listing_id],
            )
            conversation_id = cur.fetchone()[0]

        cleaned = (initial_content or "").strip()
        if cleaned:
            cur.execute(
                "CALL send_message(%s, %s, %s)",
                [conversation_id, starter_id, cleaned],
            )

    return conversation_id


def mark_conversation_read(conversation_id, student_id):
    """Mark all incoming messages in conversation_id as read for student_id."""
    with connection.cursor() as cur:
        cur.execute(
            """
            UPDATE message AS m
            SET is_read = true
            FROM conversation AS c
            WHERE c.conversation_id = m.conversation_id
              AND c.conversation_id = %s
              AND %s IN (c.user_id1, c.user_id2)
              AND m.sender_id <> %s
              AND m.is_read = false
            """,
            [conversation_id, student_id, student_id],
        )


def send_message(conversation_id, sender_id, content):
    """Send a message via the PostgreSQL stored procedure send_message."""
    try:
        with transaction.atomic(), connection.cursor() as cur:
            cur.execute(
                "CALL send_message(%s, %s, %s)",
                [conversation_id, sender_id, content],
            )
    except DatabaseError as exc:
        msg = str(exc).splitlines()[0]
        raise ValueError(msg) from exc
