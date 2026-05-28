from app import create_app
from models.db import db
from sqlalchemy import text

app = create_app()
with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE attendance ADD COLUMN engagement_score FLOAT;"))
        db.session.commit()
        print("Column engagement_score added successfully.")
    except Exception as e:
        print("Error or column already exists:", e)
