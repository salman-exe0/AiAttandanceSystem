from app import create_app
from models.db import db

app = create_app()
with app.app_context():
    print("Altering global_settings table columns to TEXT...")
    db.session.execute(db.text('ALTER TABLE global_settings ALTER COLUMN app_logo_url TYPE TEXT;'))
    db.session.execute(db.text('ALTER TABLE global_settings ALTER COLUMN app_favicon_url TYPE TEXT;'))
    db.session.commit()
    print("Alteration complete!")
