import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-change-this')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-jwt-secret-change-this')
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours

    DB_TYPE = os.getenv('DB_TYPE', 'mysql')

    if os.getenv('DATABASE_URL'):
        # Render provides DATABASE_URL, which might start with postgres:// instead of postgresql://
        db_url = os.getenv('DATABASE_URL')
        if db_url.startswith("postgres://"):
            db_url = db_url.replace("postgres://", "postgresql://", 1)
        SQLALCHEMY_DATABASE_URI = db_url
    elif DB_TYPE == 'supabase':
        SQLALCHEMY_DATABASE_URI = os.getenv('SUPABASE_DB_URL')
    else:
        # Default to MySQL (XAMPP)
        USER = os.getenv('MYSQL_USER', 'root')
        PASSWORD = os.getenv('MYSQL_PASSWORD', '')
        HOST = os.getenv('MYSQL_HOST', '127.0.0.1')
        DB = os.getenv('MYSQL_DB', 'attendance_system')
        if PASSWORD:
            SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{USER}:{PASSWORD}@{HOST}/{DB}"
        else:
            SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{USER}@{HOST}/{DB}"

    SQLALCHEMY_TRACK_MODIFICATIONS = False
