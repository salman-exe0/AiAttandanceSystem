from models.db import db
from datetime import datetime

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False, unique=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False) # 'teacher' or 'student'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    student_profile = db.relationship('Student', backref='user', uselist=False, cascade="all, delete-orphan")
    classes_taught = db.relationship('Class', backref='teacher')
    attendance_marked = db.relationship('Attendance', backref='marker')

class Student(db.Model):
    __tablename__ = 'students'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    roll_no = db.Column(db.String(50), nullable=False, unique=True)
    class_id = db.Column(db.Integer, db.ForeignKey('classes.id'), nullable=False)
    face_encoding = db.Column(db.LargeBinary, nullable=True) # Binary data for face embedding
    enrolled_at = db.Column(db.DateTime, default=datetime.utcnow)

    attendance_records = db.relationship('Attendance', backref='student')

class Class(db.Model):
    __tablename__ = 'classes'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    teacher_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    students = db.relationship('Student', backref='student_class')
    subjects = db.relationship('Subject', backref='subject_class')
    attendance_records = db.relationship('Attendance', backref='class_info')

class Subject(db.Model):
    __tablename__ = 'subjects'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False)
    class_id = db.Column(db.Integer, db.ForeignKey('classes.id'), nullable=False)

    attendance_records = db.relationship('Attendance', backref='subject')

class Attendance(db.Model):
    __tablename__ = 'attendance'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False)
    subject_id = db.Column(db.Integer, db.ForeignKey('subjects.id'), nullable=False)
    class_id = db.Column(db.Integer, db.ForeignKey('classes.id'), nullable=False)
    term = db.Column(db.String(20), nullable=False) # 'mid', 'final'
    status = db.Column(db.String(20), nullable=False) # 'present', 'absent'
    method = db.Column(db.String(20), nullable=False) # 'face', 'manual'
    date = db.Column(db.Date, nullable=False)
    time = db.Column(db.Time, nullable=False)
    engagement_score = db.Column(db.Float, nullable=True) # Emotion/Engagement from AI
    marked_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class GlobalSettings(db.Model):
    __tablename__ = 'global_settings'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    app_name = db.Column(db.String(100), nullable=False, default="AI Attendance")
    tab_title = db.Column(db.String(100), nullable=True)
    app_logo_url = db.Column(db.String(255), nullable=True)
    app_favicon_url = db.Column(db.String(255), nullable=True)
    theme_primary_color = db.Column(db.String(50), nullable=True, default="cyan-400")
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
