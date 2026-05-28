from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from models.db import db
import os

from routes.auth_routes import auth_bp
from routes.student_routes import student_bp
from routes.attendance_routes import attendance_bp
from routes.dashboard_routes import dashboard_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app)
    jwt = JWTManager(app)

    db.init_app(app)

    from routes.dashboard_routes import dashboard_bp
    from routes.class_routes import class_bp

    # Register blueprints when available
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(student_bp, url_prefix='/api/students')
    app.register_blueprint(attendance_bp, url_prefix='/api/attendance')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(class_bp, url_prefix='/api/classes')
    
    from routes.settings_routes import settings_bp
    from routes.admin_routes import admin_bp
    app.register_blueprint(settings_bp, url_prefix='/api/settings')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    @app.route('/api/health')
    def health_check():
        return jsonify({"status": "healthy", "db_type": app.config.get("DB_TYPE")}), 200

    return app

def send_daily_reports(app):
    with app.app_context():
        print("[Scheduler] Running daily attendance risk report...")
        from models.models import Student, Attendance
        all_students = Student.query.all()
        for s in all_students:
            total = Attendance.query.filter_by(student_id=s.id).count()
            if total > 0:
                present = Attendance.query.filter_by(student_id=s.id, status='present').count()
                pct = round((present / total) * 100)
                if pct < 75:
                    print(f"[Alert] Email simulated to {s.user.email} - Attendance is Critical ({pct}%)")

if __name__ == '__main__':
    app = create_app()
    with app.app_context():
        # Create all database tables based on models
        from models.models import User, Student, Class, Subject, Attendance
        db.create_all()
        print("Database tables created/verified.")
        
    try:
        from flask_apscheduler import APScheduler
        scheduler = APScheduler()
        scheduler.api_enabled = True
        scheduler.init_app(app)
        
        @scheduler.task('cron', id='daily_report', hour=18, minute=0) # run at 6:00 PM daily
        def scheduled_task():
            send_daily_reports(app)
            
        scheduler.start()
        print("Scheduler started.")
    except Exception as e:
        print(f"Failed to start scheduler: {e}")

    app.run(debug=True, port=5000, use_reloader=False)
