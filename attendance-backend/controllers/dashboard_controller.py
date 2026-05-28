from flask import jsonify
from flask_jwt_extended import get_jwt_identity
from models.models import Student, Attendance, db
from sqlalchemy import func
from datetime import date, timedelta

def get_stats():
    today = date.today()

    total_students = Student.query.count()

    present_today = db.session.query(func.count(func.distinct(Attendance.student_id))).filter(
        Attendance.date == today,
        Attendance.status == 'present'
    ).scalar() or 0

    absent_today = total_students - present_today

    # Students below 75%
    # Subquery: present count / total count * 100 for each student
    subq_present = db.session.query(
        Attendance.student_id,
        func.count(Attendance.id).label('present_count')
    ).filter(Attendance.status == 'present').group_by(Attendance.student_id).subquery()

    subq_total = db.session.query(
        Attendance.student_id,
        func.count(Attendance.id).label('total_count')
    ).group_by(Attendance.student_id).subquery()

    # Calculate short attendance in Python for simplicity (or via complex join)
    all_students = Student.query.all()
    short_count = 0
    for student in all_students:
        total = Attendance.query.filter_by(student_id=student.id).count()
        if total > 0:
            present = Attendance.query.filter_by(student_id=student.id, status='present').count()
            pct = (present / total) * 100
            if pct < 75:
                short_count += 1

    today_attendances = Attendance.query.filter(
        Attendance.date == today,
        Attendance.status == 'present',
        Attendance.engagement_score.isnot(None)
    ).all()

    avg_engagement = 0
    if today_attendances:
        avg_engagement = round(sum(a.engagement_score for a in today_attendances) / len(today_attendances) * 100)

    return jsonify({
        'totalStudents': total_students,
        'presentToday': present_today,
        'absentToday': absent_today,
        'shortAttendance': short_count,
        'avgEngagement': avg_engagement
    }), 200

def get_short_attendance():
    students_data = []
    all_students = Student.query.all()
    for student in all_students:
        total = Attendance.query.filter_by(student_id=student.id).count()
        if total > 0:
            present = Attendance.query.filter_by(student_id=student.id, status='present').count()
            pct = round((present / total) * 100, 1)
            if pct < 75:
                students_data.append({
                    'name': student.user.name,
                    'rollNo': student.roll_no,
                    'percentage': pct
                })
    
    # Sort by percentage
    students_data.sort(key=lambda x: x['percentage'])

    return jsonify(students_data), 200

def get_weekly():
    today = date.today()
    seven_days_ago = today - timedelta(days=7)
    
    # Simple query and processing in Python to handle multiple DB dialects seamlessly
    attendances = Attendance.query.filter(Attendance.date >= seven_days_ago).all()
    
    days_map = {}
    for i in range(7):
        d = (seven_days_ago + timedelta(days=i+1))
        days_map[d.strftime('%Y-%m-%d')] = {'day': d.strftime('%a'), 'present': 0, 'absent': 0, 'date_obj': d}

    for a in attendances:
        d_str = a.date.strftime('%Y-%m-%d')
        if d_str in days_map:
            if a.status.lower() == 'present':
                days_map[d_str]['present'] += 1
            else:
                days_map[d_str]['absent'] += 1

    weekly = []
    for d_str in sorted(days_map.keys()):
        weekly.append({
            'day': days_map[d_str]['day'],
            'present': days_map[d_str]['present'],
            'absent': days_map[d_str]['absent']
        })

    return jsonify(weekly), 200

def get_student_dashboard():
    user_id = int(get_jwt_identity())
    student = Student.query.filter_by(user_id=user_id).first()
    if not student:
        return jsonify({'error': 'Student not found'}), 404

    total = Attendance.query.filter_by(student_id=student.id).count()
    if total == 0:
        return jsonify({'overall': 100, 'midTerm': 100, 'finalTerm': 100, 'subjects': []}), 200

    present = Attendance.query.filter_by(student_id=student.id, status='present').count()
    overall = int(round((present / total) * 100))

    mid_total = Attendance.query.filter_by(student_id=student.id, term='mid').count()
    mid_present = Attendance.query.filter_by(student_id=student.id, term='mid', status='present').count()
    mid = int(round((mid_present / mid_total) * 100)) if mid_total > 0 else 100

    final_total = Attendance.query.filter_by(student_id=student.id, term='final').count()
    final_present = Attendance.query.filter_by(student_id=student.id, term='final', status='present').count()
    final = int(round((final_present / final_total) * 100)) if final_total > 0 else 100

    attendances = Attendance.query.filter_by(student_id=student.id).all()
    sub_map = {}
    for a in attendances:
        sub_name = a.subject.name
        if sub_name not in sub_map:
            sub_map[sub_name] = {'present': 0, 'absent': 0}
        if a.status.lower() == 'present':
            sub_map[sub_name]['present'] += 1
        else:
            sub_map[sub_name]['absent'] += 1

    subjects = []
    for s_name, counts in sub_map.items():
        t = counts['present'] + counts['absent']
        pct = int(round((counts['present'] / t) * 100)) if t > 0 else 100
        subjects.append({
            'subject': s_name,
            'present': counts['present'],
            'absent': counts['absent'],
            'percentage': pct
        })

    return jsonify({
        'overall': overall,
        'midTerm': mid,
        'finalTerm': final,
        'subjects': subjects
    }), 200

from flask import request

def get_copilot_response():
    data = request.get_json()
    query = data.get('query', '').lower()

    # Simple Keyword-based Intent Matching (Simulation of NLP)
    if 'lowest' in query or 'at risk' in query or 'worst' in query:
        # Find student with lowest attendance
        all_students = Student.query.all()
        lowest_pct = 100
        lowest_student = None
        for s in all_students:
            total = Attendance.query.filter_by(student_id=s.id).count()
            if total > 0:
                present = Attendance.query.filter_by(student_id=s.id, status='present').count()
                pct = round((present / total) * 100)
                if pct < lowest_pct:
                    lowest_pct = pct
                    lowest_student = s.user.name
        
        if lowest_student:
            return jsonify({'reply': f"The student with the lowest attendance is **{lowest_student}** at {lowest_pct}%."})
        else:
            return jsonify({'reply': "I couldn't find enough attendance data to determine that."})

    elif 'highest' in query or 'best' in query:
        return jsonify({'reply': "Based on recent logs, most of your class is doing great, but the system needs a bit more data to confidently name the 'best' student!"})

    elif 'how many students' in query or 'total' in query:
        total = Student.query.count()
        return jsonify({'reply': f"You currently have **{total}** students registered across all your classes."})
        
    elif 'export' in query or 'download' in query:
        return jsonify({'reply': "To export attendance, please navigate to the **Data Export** tab on the sidebar. You can download Excel reports there."})

    elif 'hi' in query or 'hello' in query:
        return jsonify({'reply': "Hello! I am your AI Copilot. You can ask me things like 'Who has the lowest attendance?' or 'How many students do I have?'"})

    else:
        return jsonify({'reply': "I'm sorry, I'm still learning. Could you rephrase that? Try asking me about 'lowest attendance' or 'total students'."})
