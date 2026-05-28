from app import create_app
from models.db import db
from sqlalchemy import text

app = create_app()

with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE global_settings ADD COLUMN tab_title VARCHAR(100) DEFAULT NULL;"))
        print("Added tab_title column.")
    except Exception as e:
        print("Error adding tab_title:", e)
        
    try:
        db.session.execute(text("ALTER TABLE global_settings ADD COLUMN app_favicon_url VARCHAR(255) DEFAULT NULL;"))
        print("Added app_favicon_url column.")
    except Exception as e:
        print("Error adding app_favicon_url:", e)
        
    db.session.commit()
    print("Database alteration complete!")
