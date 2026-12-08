from ..config import get_db_connection

def get_student_university_modules(student_id: int = None) -> list:
    """Fetch university degree modules enrolled for student."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            if student_id:
                cur.execute("""
                    SELECT m.*, ume.is_starred
                    FROM university_modules m
                    JOIN university_module_enrollments ume ON m.id = ume.module_id
                    WHERE ume.user_id = %s
                    ORDER BY m.code ASC
                """, (student_id,))
                rows = cur.fetchall()
                if rows:
                    return rows

            # Fallback or overview of all available degree modules
            cur.execute("""
                SELECT id, code, name, semester, faculty, credits, lecturer, description
                FROM university_modules
                ORDER BY code ASC
            """)
            return cur.fetchall()
    finally:
        conn.close()

def get_module_syllabus_weeks(module_id: int) -> dict:
    """Fetch week-by-week lectures and materials for a module."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM university_modules WHERE id = %s", (module_id,))
            module = cur.fetchone()
            if not module:
                return {"error": "Module not found"}

            cur.execute("""
                SELECT * FROM university_module_weeks 
                WHERE module_id = %s 
                ORDER BY week_number ASC
            """, (module_id,))
            weeks = cur.fetchall()

            for w in weeks:
                cur.execute("""
                    SELECT id, title, file_type, file_url
                    FROM university_module_materials
                    WHERE week_id = %s
                    ORDER BY id ASC
                """, (w["id"],))
                w["materials"] = cur.fetchall()

            module["weeks"] = weeks
            return module
    finally:
        conn.close()
