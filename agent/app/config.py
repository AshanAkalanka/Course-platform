import os
from pathlib import Path
from dotenv import load_dotenv
import pymysql
import pymysql.cursors

# Load .env from agent/ directory
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

GEMINI_MODEL = os.getenv('GEMINI_MODEL', 'gemini-2.0-flash')
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY', '').strip()

AGENT_HOST = os.getenv('AGENT_HOST', '0.0.0.0')
AGENT_PORT = int(os.getenv('AGENT_PORT', '8000'))
DEBUG = os.getenv('DEBUG', 'true').lower() == 'true'

DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'course_platform')
DB_PORT = int(os.getenv('DB_PORT', '3306'))

EXPRESS_BACKEND_URL = os.getenv('EXPRESS_BACKEND_URL', 'http://localhost:5000')

def get_db_connection():
    """Returns a direct pymysql connection returning Dict rows."""
    return pymysql.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        port=DB_PORT,
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True
    )
