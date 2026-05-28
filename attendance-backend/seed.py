from app import create_app
from models.db import db
from models.models import User, Student
import bcrypt

app = create_app()
with app.app_context():
    # Ensure a class exists first
    from models.models import Class
    test_class = Class.query.first()
    if not test_class:
        test_class = Class(name='BSCS-E1')
        # We need a teacher for the class
        teacher = User.query.filter_by(email='teacher@example.com').first()
        if not teacher:
            hashed = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            teacher = User(name='Admin Teacher', email='teacher@example.com', password=hashed, role='teacher')
            db.session.add(teacher)
            db.session.flush()
        test_class.teacher_id = teacher.id
        db.session.add(test_class)
        db.session.flush()
    else:
        teacher = User.query.filter_by(email='teacher@example.com').first()

    # Check if student exists
    student_user = User.query.filter_by(email='student@example.com').first()
    if not student_user:
        hashed = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        student_user = User(name='John Doe', email='student@example.com', password=hashed, role='student')
        db.session.add(student_user)
        db.session.flush() # To get the user ID
        
        student_record = Student(user_id=student_user.id, roll_no='BSCS-E1-01', class_id=test_class.id)
        db.session.add(student_record)
        
    db.session.commit()
    print("Database seeded with dummy users!")
