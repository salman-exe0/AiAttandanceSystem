from flask import request, jsonify
from models.models import User, Student
from models.db import db
from face_recognition_module.enroll import enroll_student_face
import bcrypt

def register_student():
    data = request.get_json()

    name = data.get('name')
    roll_no = data.get('rollNo')
    email = data.get('email')
    password = data.get('password')
    class_id = data.get('classId')
    face_img = data.get('faceImage')

    # Check if user exists
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'error': 'Email already registered'}), 400

    existing_student = Student.query.filter_by(roll_no=roll_no).first()
    if existing_student:
        return jsonify({'error': 'Roll number already exists'}), 400

    # Hash password
    hashed_password = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    # Create User
    new_user = User(name=name, email=email, password=hashed_password, role='student')
    db.session.add(new_user)
    db.session.flush() # Get user ID without committing yet

    # Create Student
    new_student = Student(user_id=new_user.id, roll_no=roll_no, class_id=class_id)
    db.session.add(new_student)
    db.session.flush()

    # Enroll face
    success, message = enroll_student_face(new_student.id, face_img)
    if not success:
        db.session.rollback()
        return jsonify({'error': message}), 400

    db.session.commit()
    return jsonify({'success': True, 'studentId': new_student.id}), 201

def get_students():
    class_id = request.args.get('classId')
    query = Student.query.join(User)

    if class_id:
        query = query.filter(Student.class_id == class_id)

    from models.models import Attendance
    
    students = query.all()
    result = []
    for s in students:
        total = Attendance.query.filter_by(student_id=s.id).count()
        present = Attendance.query.filter_by(student_id=s.id, status='present').count()
        
        pct = 100
        if total > 0:
            pct = round((present / total) * 100)
            
        risk_status = 'Safe'
        if pct < 75:
            risk_status = 'Critical'
        elif pct < 85:
            risk_status = 'At-Risk'
            
        risk_score = 100 - pct

        result.append({
            'id': s.id,
            'name': s.user.name,
            'rollNo': s.roll_no,
            'email': s.user.email,
            'riskStatus': risk_status,
            'riskScore': risk_score,
            'attendancePct': pct
        })

    return jsonify(result), 200

import csv
import io

def bulk_register():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
        
    class_id = request.form.get('classId')
    if not class_id:
        return jsonify({'error': 'Class ID is required'}), 400

    try:
        stream = io.StringIO(file.stream.read().decode("UTF8"), newline=None)
        csv_input = csv.DictReader(stream)
        
        success_count = 0
        for row in csv_input:
            # required columns: name, rollNo, email, password
            name = row.get('name')
            rollNo = row.get('rollNo')
            email = row.get('email')
            password = row.get('password')
            
            if not all([name, rollNo, email, password]):
                continue # skip invalid rows
                
            # Check if user already exists
            existing_user = User.query.filter_by(email=email).first()
            if existing_user:
                continue
                
            hashed_pw = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
            new_user = User(name=name, email=email, password=hashed_pw, role='student')
            db.session.add(new_user)
            db.session.flush() # get user ID
            
            new_student = Student(
                user_id=new_user.id,
                roll_no=rollNo,
                class_id=class_id
            )
            db.session.add(new_student)
            success_count += 1
            
        db.session.commit()
        return jsonify({'message': f'Successfully registered {success_count} students'}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def delete_student(student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({'error': 'Student not found'}), 404

    user = User.query.get(student.user_id)
    
    db.session.delete(student)
    if user:
        db.session.delete(user)
        
    db.session.commit()
    return jsonify({'success': True}), 200
