from flask import request, jsonify, send_file
from flask_jwt_extended import get_jwt_identity
from models.models import Student, User, Subject, Attendance
from models.db import db
from face_recognition_module.recognize import recognize_face
from utils.excel_export import generate_excel
from datetime import datetime

def recognize_student():
    data = request.get_json()
    image_b64 = data.get('image')
    class_id = data.get('classId')
    term = data.get('term')
    subject_name = data.get('subject')

    matches, message = recognize_face(image_b64)

    if not matches:
        return jsonify({'recognized': False, 'message': message}), 200

    recognized_students = []
    today = datetime.now().date()
    subject_model = Subject.query.filter_by(name=subject_name, class_id=class_id).first()
    emotion_scores = {'Focused': 1.0, 'Happy': 0.8, 'Confused': 0.4, 'Bored': 0.2, 'Unknown': 0.5}

    for match in matches:
        student_id = match['student_id']
        liveness_score = match['liveness_score']
        detected_emotion = match['emotion']

        if liveness_score < 0.5:
            # We skip spoofed faces in a crowd, but we can add an alert to the response if we want.
            # For now, just skip adding them to the recognized list.
            continue

        student = Student.query.get(student_id)
        if not student:
            continue

        # Check if already marked present today
        already_marked = False
        if subject_model:
            existing = Attendance.query.filter_by(
                student_id=student.id,
                subject_id=subject_model.id,
                date=today,
                term=term,
                status='present'
            ).first()
            if existing:
                already_marked = True

        engagement_score = emotion_scores.get(detected_emotion, 0.5)

        recognized_students.append({
            'studentId': student.id,
            'name': student.user.name,
            'rollNo': student.roll_no,
            'time': datetime.now().strftime('%H:%M:%S'),
            'livenessScore': liveness_score,
            'emotion': detected_emotion,
            'engagementScore': engagement_score,
            'alreadyMarked': already_marked
        })

    if not recognized_students:
        return jsonify({'recognized': False, 'message': 'No valid faces found or all already marked/spoofed'}), 200

    return jsonify({
        'recognized': True,
        'students': recognized_students
    }), 200

def save_manual_attendance():
    data = request.get_json()
    records = data.get('records') # [{ studentId, status }]
    class_id = data.get('classId')
    subject_name = data.get('subject')
    term = data.get('term')
    date_str = data.get('date')
    teacher_id = int(get_jwt_identity())

    # Find or create subject
    subject = Subject.query.filter_by(name=subject_name, class_id=class_id).first()
    if not subject:
        subject = Subject(name=subject_name, class_id=class_id)
        db.session.add(subject)
        db.session.flush()

    date_obj = datetime.strptime(date_str, '%Y-%m-%d').date()

    for record in records:
        existing_records = Attendance.query.filter_by(
            student_id=record['studentId'],
            subject_id=subject.id,
            date=date_obj,
            term=term
        ).all()

        if existing_records:
            # Update the first one and clean up duplicates
            attendance = existing_records[0]
            attendance.status = record['status']
            attendance.method = 'manual'
            attendance.time = datetime.now().time()
            attendance.marked_by = teacher_id
            if 'engagementScore' in record:
                attendance.engagement_score = record['engagementScore']

            for dup in existing_records[1:]:
                db.session.delete(dup)
        else:
            attendance = Attendance(
                student_id=record['studentId'],
                subject_id=subject.id,
                class_id=class_id,
                term=term,
                status=record['status'],
                method='manual',
                date=date_obj,
                time=datetime.now().time(),
                marked_by=teacher_id,
                engagement_score=record.get('engagementScore')
            )
            db.session.add(attendance)
    
    db.session.commit()
    return jsonify({'success': True}), 200

def end_session():
    # Similar to manual, but called at the end of a live session
    return save_manual_attendance()

def get_records():
    class_id = request.args.get('classId')
    subject_name = request.args.get('subject')
    term = request.args.get('term')
    date_str = request.args.get('date')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('limit', 20))

    query = Attendance.query.filter_by(class_id=class_id)
    
    if term:
        query = query.filter_by(term=term)
    if date_str:
        date_obj = datetime.strptime(date_str, '%Y-%m-%d').date()
        query = query.filter_by(date=date_obj)
    
    # Needs join for subject filtering
    if subject_name:
        query = query.join(Subject).filter(Subject.name == subject_name)

    pagination = query.order_by(Attendance.date.desc(), Attendance.time.desc()).paginate(page=page, per_page=per_page, error_out=False)
    
    records = []
    for a in pagination.items:
        records.append({
            'id': a.id,
            'studentId': a.student_id,
            'rollNo': a.student.roll_no,
            'name': a.student.user.name,
            'subject': a.subject.name,
            'date': a.date.strftime('%Y-%m-%d'),
            'time': a.time.strftime('%H:%M:%S'),
            'status': a.status,
            'term': a.term,
            'method': a.method
        })

    return jsonify({
        'records': records,
        'page': page,
        'pages': pagination.pages,
        'total': pagination.total
    }), 200

from models.models import Class, Subject, Student, User, Attendance
from flask_jwt_extended import get_jwt_identity

def export_excel():
    class_id = request.args.get('classId')
    term = request.args.get('term')
    from_date_str = request.args.get('from')
    to_date_str = request.args.get('to')
    subject_name = request.args.get('subject')

    cls = Class.query.get(class_id)
    if not cls:
        return jsonify({'error': 'Class not found'}), 404
        
    subject = Subject.query.filter_by(name=subject_name, class_id=class_id).first()
    if not subject:
        return jsonify({'error': 'Subject not found'}), 404
        
    teacher_id = get_jwt_identity()
    teacher = User.query.get(teacher_id)
    
    query = Attendance.query.filter_by(class_id=class_id, term=term, subject_id=subject.id)
    if from_date_str and to_date_str:
        from_date = datetime.strptime(from_date_str, '%Y-%m-%d').date()
        to_date = datetime.strptime(to_date_str, '%Y-%m-%d').date()
        query = query.filter(Attendance.date.between(from_date, to_date))

    attendances = query.order_by(Attendance.date.asc(), Attendance.time.asc()).all()

    # Get unique dates in chronological order
    unique_dates = sorted(list(set([a.date for a in attendances])))

    # Get all students for the class
    students = Student.query.filter_by(class_id=class_id).all()
    # Sort students by roll no
    students.sort(key=lambda s: s.roll_no)

    # Build matrix
    # records = [ { 'student': StudentObj, 'attendance': { date_obj: 'present'/'absent' } } ]
    records = []
    
    # Pre-index attendance for O(1) lookup
    att_map = {}
    for a in attendances:
        if a.student_id not in att_map:
            att_map[a.student_id] = {}
        # If there are multiple records per day, we take the last one or just the status
        att_map[a.student_id][a.date] = a.status

    for s in students:
        student_att = att_map.get(s.id, {})
        records.append({
            'student_name': s.user.name,
            'roll_no': s.roll_no,
            'attendance': student_att
        })

    excel_buffer = generate_excel(records, unique_dates, cls.name, subject.name, teacher.name, term)

    return send_file(
        excel_buffer,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'attendance_{subject.name.replace(" ", "_")}_{term}_{from_date_str}_to_{to_date_str}.xlsx'
    )
