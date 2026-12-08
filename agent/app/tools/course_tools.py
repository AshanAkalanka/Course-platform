from ..config import get_db_connection

def search_courses(query: str = "") -> list:
    """Search courses by title, category, or description."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            if not query.strip():
                cur.execute("""
                    SELECT id, title, category, level, description, duration, price, instructor 
                    FROM courses 
                    WHERE status = 'published' 
                    LIMIT 8
                """)
            else:
                q = f"%{query.strip()}%"
                cur.execute("""
                    SELECT id, title, category, level, description, duration, price, instructor 
                    FROM courses 
                    WHERE status = 'published' AND (title LIKE %s OR category LIKE %s OR description LIKE %s)
                    LIMIT 8
                """, (q, q, q))
            return cur.fetchall()
    finally:
        conn.close()

def get_course_curriculum(course_id: int) -> dict:
    """Get course information and its lessons breakdown."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, title, category, description, duration, instructor, level
                FROM courses WHERE id = %s
            """, (course_id,))
            course = cur.fetchone()
            if not course:
                return {"error": "Course not found"}

            cur.execute("""
                SELECT id, title, video_url, content, lesson_order
                FROM lessons WHERE course_id = %s
                ORDER BY lesson_order ASC
            """, (course_id,))
            lessons = cur.fetchall()
            course["lessons"] = lessons
            return course
    finally:
        conn.close()

def get_lesson_content(lesson_id: int) -> dict:
    """Get full lesson details, description, and preview text."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT l.id, l.title, l.video_url, l.content, l.lesson_order, l.course_id, c.title AS course_title
                FROM lessons l
                JOIN courses c ON l.course_id = c.id
                WHERE l.id = %s
            """, (lesson_id,))
            return cur.fetchone() or {"error": "Lesson not found"}
    finally:
        conn.close()
