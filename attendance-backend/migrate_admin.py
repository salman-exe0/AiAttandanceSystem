from app import create_app
from models.db import db
from models.models import User, GlobalSettings
import bcrypt

app = create_app()

with app.app_context():
    print("Creating GlobalSettings table...")
    db.create_all()
    
    # Check if settings exist
    settings = GlobalSettings.query.first()
    if not settings:
        print("Inserting default settings...")
        settings = GlobalSettings(app_name="AI Attendance", app_logo_url="", theme_primary_color="cyan-400")
        db.session.add(settings)
    
    # Check if admin exists
    admin = User.query.filter_by(email="admin@system.com").first()
    hashed = bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    if not admin:
        print("Creating default admin user...")
        admin = User(
            name="Super Admin",
            email="admin@system.com",
            password=hashed,
            role="admin"
        )
        db.session.add(admin)
    else:
        print("Updating existing admin password to bcrypt hash...")
        admin.password = hashed
        
        
    db.session.commit()
    print("Migration complete!")
