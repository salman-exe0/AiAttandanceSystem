from app import create_app
from models.db import db

app = create_app()

with app.app_context():
    print("Enabling Row Level Security (RLS) on all tables to secure Supabase Data API...")
    tables = ['users', 'global_settings', 'classes', 'students', 'subjects', 'attendance']
    
    for table in tables:
        try:
            db.session.execute(db.text(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;"))
            print(f"RLS enabled on {table}.")
        except Exception as e:
            print(f"Error enabling RLS on {table}: {e}")
            
    db.session.commit()
    print("RLS security applied successfully!")
