import httpx
from ..config import get_db_connection, EXPRESS_BACKEND_URL

def get_student_profile_and_enrollments(student_email_or_id) -> dict:
    """Retrieve student information and enrolled courses to contextualize auto-replies."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            if isinstance(student_email_or_id, int) or str(student_email_or_id).isdigit():
                cur.execute("SELECT id, name, email, role FROM users WHERE id = %s", (int(student_email_or_id),))
            else:
                cur.execute("SELECT id, name, email, role FROM users WHERE email = %s", (str(student_email_or_id).strip(),))
            user = cur.fetchone()
            if not user:
                return {"found": False}

            cur.execute("""
                SELECT c.id, c.title, c.category, e.status, e.created_at
                FROM enrollments e
                JOIN courses c ON e.course_id = c.id
                WHERE e.user_id = %s
            """, (user["id"],))
            user["enrolled_courses"] = cur.fetchall()
            user["found"] = True
            return user
    finally:
        conn.close()

def send_admin_auto_reply_to_chat(conversation_id: int, reply_text: str, admin_user_id: int = 1) -> dict:
    """Inserts an automated response on behalf of administration into the conversation thread."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            # Insert message
            cur.execute("""
                INSERT INTO chat_messages (conversation_id, sender_id, message_text)
                VALUES (%s, %s, %s)
            """, (conversation_id, admin_user_id, reply_text))
            msg_id = cur.lastrowid

            # Update conversation updated_at
            cur.execute("UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = %s", (conversation_id,))

            # Find recipient student in the conversation
            cur.execute("""
                SELECT user_id FROM conversation_participants 
                WHERE conversation_id = %s AND user_id != %s
            """, (conversation_id, admin_user_id))
            recipients = cur.fetchall()

            for r in recipients:
                # Add notification
                cur.execute("""
                    INSERT INTO notifications (user_id, title, message)
                    VALUES (%s, %s, %s)
                """, (
                    r["user_id"],
                    "Academic Support Reply",
                    reply_text[:120] + ("..." if len(reply_text) > 120 else "")
                ))

            return {"success": True, "message_id": msg_id}
    finally:
        conn.close()

def update_contact_message_status(contact_id: int, reply_text: str = '') -> bool:
    """Updates contact message inquiry and stores automated reply."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                UPDATE contact_messages 
                SET is_read = 1, reply_text = %s, replied_at = CURRENT_TIMESTAMP
                WHERE id = %s
            """, (reply_text, contact_id))
            return True
    finally:
        conn.close()
