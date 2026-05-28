# AI-Based Face Recognition Attendance System
# Backend Design Document (Python Flask + MySQL)

---

## Tech Stack
- Python 3.10
- Flask (REST API)
- OpenCV (face detection + low-light enhancement)
- face_recognition library (dlib — face encoding & matching)
- MySQL 8.0 (database)
- Flask-JWT-Extended (authentication)
- openpyxl + pandas (Excel export)
- Flask-CORS (allow React frontend requests)
- bcrypt (password hashing)

---

## Project Folder Structure

```
attendance-backend/
│
├── app.py                        (Flask app entry point)
├── config.py                     (DB config, JWT secret key)
├── requirements.txt              (all pip packages)
│
├── database/
│   └── schema.sql                (all MySQL CREATE TABLE statements)
│
├── routes/
│   ├── auth_routes.py            (login endpoint)
│   ├── student_routes.py         (register, list, delete students)
│   ├── attendance_routes.py      (mark, fetch, export attendance)
│   └── dashboard_routes.py       (stats, charts, short attendance)
│
├── controllers/
│   ├── auth_controller.py        (login logic)
│   ├── student_controller.py     (student CRUD logic)
│   ├── attendance_controller.py  (attendance logic)
│   └── dashboard_controller.py   (dashboard data logic)
│
├── face_recognition_module/
│   ├── recognize.py              (main face recognition function)
│   ├── enroll.py                 (save new student face encoding)
│   └── enhance.py                (low-light brightness fix)
│
├── models/
│   ├── db.py                     (MySQL connection)
│   ├── user_model.py             (teacher/student queries)
│   ├── student_model.py          (student queries)
│   └── attendance_model.py       (attendance queries)
│
├── utils/
│   ├── jwt_helper.py             (token creation & verification)
│   ├── excel_export.py           (generate Excel file)
│   └── helpers.py                (date/time formatting)
│
└── face_data/
    └── encodings.pkl             (saved face encodings file)
```

---

## MySQL Database Schema

```sql
-- ============================================
-- DATABASE: attendance_system
-- ============================================

CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- ─── TABLE 1: users ───────────────────────────
-- Stores both teachers and students
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(100) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,        -- bcrypt hashed
    role        ENUM('teacher', 'student') NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── TABLE 2: students ────────────────────────
-- Extra info for students only
CREATE TABLE students (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    roll_no         VARCHAR(50) NOT NULL UNIQUE,
    class_id        INT NOT NULL,
    face_encoding   LONGBLOB,              -- stored face encoding (binary)
    enrolled_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id)
);

-- ─── TABLE 3: classes ─────────────────────────
CREATE TABLE classes (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,      -- e.g. "BSCS-E1"
    teacher_id  INT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- ─── TABLE 4: subjects ────────────────────────
CREATE TABLE subjects (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,      -- e.g. "Software Engineering"
    class_id    INT NOT NULL,
    FOREIGN KEY (class_id) REFERENCES classes(id)
);

-- ─── TABLE 5: attendance ──────────────────────
-- Core attendance records
CREATE TABLE attendance (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    student_id      INT NOT NULL,
    subject_id      INT NOT NULL,
    class_id        INT NOT NULL,
    term            ENUM('mid', 'final') NOT NULL,
    status          ENUM('present', 'absent') NOT NULL,
    method          ENUM('face', 'manual') NOT NULL,   -- how attendance was marked
    date            DATE NOT NULL,
    time            TIME NOT NULL,
    marked_by       INT NOT NULL,                       -- teacher user id
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (marked_by) REFERENCES users(id)
);

-- ─── INDEXES for faster queries ───────────────
CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_term ON attendance(term);
```

---

## app.py — Flask Entry Point

```python
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config

from routes.auth_routes import auth_bp
from routes.student_routes import student_bp
from routes.attendance_routes import attendance_bp
from routes.dashboard_routes import dashboard_bp

app = Flask(__name__)
app.config.from_object(Config)

CORS(app)           # allow React frontend (localhost:3000)
jwt = JWTManager(app)

# Register all route blueprints
app.register_blueprint(auth_bp,        url_prefix='/api/auth')
app.register_blueprint(student_bp,     url_prefix='/api/students')
app.register_blueprint(attendance_bp,  url_prefix='/api/attendance')
app.register_blueprint(dashboard_bp,   url_prefix='/api/dashboard')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

---

## config.py

```python
import os

class Config:
    SECRET_KEY          = 'your-secret-key-change-this'
    JWT_SECRET_KEY      = 'your-jwt-secret-change-this'
    JWT_ACCESS_TOKEN_EXPIRES = 86400    # 24 hours

    MYSQL_HOST      = 'localhost'
    MYSQL_USER      = 'root'
    MYSQL_PASSWORD  = 'yourpassword'
    MYSQL_DB        = 'attendance_system'
```

---

## models/db.py — Database Connection

```python
import mysql.connector
from config import Config

def get_db():
    conn = mysql.connector.connect(
        host     = Config.MYSQL_HOST,
        user     = Config.MYSQL_USER,
        password = Config.MYSQL_PASSWORD,
        database = Config.MYSQL_DB
    )
    return conn
```

---

## API Endpoints — Complete List

```
AUTH:
POST   /api/auth/login               Login (teacher or student)

STUDENTS:
GET    /api/students                 Get all students (teacher only)
POST   /api/students/register        Register new student + face
DELETE /api/students/<id>            Delete student

ATTENDANCE:
POST   /api/attendance/recognize     Send webcam frame → get recognized student
POST   /api/attendance/manual        Save manual attendance
POST   /api/attendance/end-session   Save complete session attendance
GET    /api/attendance/records       Get records with filters
GET    /api/attendance/export        Download Excel file
GET    /api/attendance/summary       Student's own attendance summary

DASHBOARD:
GET    /api/dashboard/stats          Total students, present today, absent, short
GET    /api/dashboard/weekly         Weekly attendance for chart
GET    /api/dashboard/short-attendance   Students below 75%
```

---

## AUTH Routes & Controller

```python
# routes/auth_routes.py
from flask import Blueprint
from controllers.auth_controller import login
auth_bp = Blueprint('auth', __name__)

auth_bp.route('/login', methods=['POST'])(login)


# controllers/auth_controller.py
from flask import request, jsonify
from flask_jwt_extended import create_access_token
from models.db import get_db
import bcrypt

def login():
    data  = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role  = data.get('role')     # 'teacher' or 'student'

    db     = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute(
        "SELECT * FROM users WHERE email = %s AND role = %s",
        (email, role)
    )
    user = cursor.fetchone()

    if not user:
        return jsonify({ 'error': 'User not found' }), 404

    # Check password
    if not bcrypt.checkpw(password.encode(), user['password'].encode()):
        return jsonify({ 'error': 'Wrong password' }), 401

    # Create JWT token
    token = create_access_token(identity={
        'id': user['id'],
        'name': user['name'],
        'role': user['role']
    })

    return jsonify({
        'token': token,
        'user': { 'id': user['id'], 'name': user['name'], 'role': user['role'] }
    }), 200
```

---

## Face Recognition Module

### enhance.py — Low Light Fix

```python
import cv2
import numpy as np

def enhance_brightness(image):
    """
    Fixes dark/dim images using CLAHE (Contrast Limited Adaptive Histogram Equalization)
    Works much better than simple brightness increase.
    """
    # Convert to LAB color space
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)

    # Apply CLAHE only on the L (lightness) channel
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    l_enhanced = clahe.apply(l)

    # Merge back and convert to BGR
    enhanced_lab = cv2.merge([l_enhanced, a, b])
    enhanced_image = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)

    return enhanced_image


def is_low_light(image):
    """Check if image is dark (average brightness below threshold)"""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    avg_brightness = np.mean(gray)
    return avg_brightness < 80     # below 80 = dark image
```

---

### enroll.py — Save Student Face

```python
import face_recognition
import pickle
import os
import numpy as np
import base64
import cv2

ENCODINGS_FILE = 'face_data/encodings.pkl'

def enroll_student_face(student_id, image_base64):
    """
    Takes a base64 image of student face.
    Generates face encoding and saves it.
    """
    # Decode base64 image
    img_data = base64.b64decode(image_base64.split(',')[1])
    np_arr   = np.frombuffer(img_data, np.uint8)
    image    = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Get face encoding
    encodings = face_recognition.face_encodings(rgb_image)

    if len(encodings) == 0:
        return False, "No face detected in image"

    encoding = encodings[0]

    # Load existing encodings file
    if os.path.exists(ENCODINGS_FILE):
        with open(ENCODINGS_FILE, 'rb') as f:
            data = pickle.load(f)
    else:
        data = { 'student_ids': [], 'encodings': [] }

    # Add new encoding
    data['student_ids'].append(student_id)
    data['encodings'].append(encoding)

    # Save back
    with open(ENCODINGS_FILE, 'wb') as f:
        pickle.dump(data, f)

    return True, "Face enrolled successfully"
```

---

### recognize.py — Identify Face from Webcam

```python
import face_recognition
import pickle
import numpy as np
import base64
import cv2
import os
from face_recognition_module.enhance import enhance_brightness, is_low_light

ENCODINGS_FILE = 'face_data/encodings.pkl'

def recognize_face(image_base64):
    """
    Takes base64 image from webcam.
    Returns student_id if face recognized, else None.
    """
    # Decode base64 image
    img_data  = base64.b64decode(image_base64.split(',')[1])
    np_arr    = np.frombuffer(img_data, np.uint8)
    image     = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    # Apply brightness fix if image is dark
    if is_low_light(image):
        image = enhance_brightness(image)

    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Load saved encodings
    if not os.path.exists(ENCODINGS_FILE):
        return None, "No students enrolled yet"

    with open(ENCODINGS_FILE, 'rb') as f:
        data = pickle.load(f)

    if len(data['encodings']) == 0:
        return None, "No face data found"

    # Find faces in current frame
    face_locations = face_recognition.face_locations(rgb_image)
    face_encodings = face_recognition.face_encodings(rgb_image, face_locations)

    if len(face_encodings) == 0:
        return None, "No face detected in frame"

    for face_encoding in face_encodings:
        # Compare with all stored encodings
        matches   = face_recognition.compare_faces(data['encodings'], face_encoding, tolerance=0.5)
        distances = face_recognition.face_distance(data['encodings'], face_encoding)

        if True in matches:
            best_match_index = np.argmin(distances)
            if matches[best_match_index]:
                student_id = data['student_ids'][best_match_index]
                return student_id, "recognized"

    return None, "Face not recognized"
```

---

## Attendance Routes & Controller

```python
# routes/attendance_routes.py
from flask import Blueprint
from flask_jwt_extended import jwt_required
from controllers.attendance_controller import (
    recognize_student, save_manual_attendance,
    end_session, get_records, export_excel
)

attendance_bp = Blueprint('attendance', __name__)

attendance_bp.route('/recognize',    methods=['POST'])(jwt_required()(recognize_student))
attendance_bp.route('/manual',       methods=['POST'])(jwt_required()(save_manual_attendance))
attendance_bp.route('/end-session',  methods=['POST'])(jwt_required()(end_session))
attendance_bp.route('/records',      methods=['GET'])(jwt_required()(get_records))
attendance_bp.route('/export',       methods=['GET'])(jwt_required()(export_excel))


# controllers/attendance_controller.py
from flask import request, jsonify, send_file
from flask_jwt_extended import get_jwt_identity
from models.db import get_db
from face_recognition_module.recognize import recognize_face
from utils.excel_export import generate_excel
from datetime import datetime
import io

def recognize_student():
    data      = request.get_json()
    image_b64 = data.get('image')
    class_id  = data.get('classId')
    term      = data.get('term')
    subject   = data.get('subject')

    student_id, message = recognize_face(image_b64)

    if student_id is None:
        return jsonify({ 'recognized': False, 'message': message }), 200

    # Get student info from DB
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.id, u.name, s.roll_no
        FROM students s
        JOIN users u ON s.user_id = u.id
        WHERE s.id = %s
    """, (student_id,))
    student = cursor.fetchone()

    return jsonify({
        'recognized': True,
        'studentId':  student['id'],
        'name':       student['name'],
        'rollNo':     student['roll_no'],
        'time':       datetime.now().strftime('%H:%M:%S')
    }), 200


def save_manual_attendance():
    data     = request.get_json()
    records  = data.get('records')   # [{ studentId, status }]
    class_id = data.get('classId')
    subject  = data.get('subject')
    term     = data.get('term')
    date     = data.get('date')
    teacher  = get_jwt_identity()

    db     = get_db()
    cursor = db.cursor()

    # Get subject_id
    cursor.execute("SELECT id FROM subjects WHERE name = %s AND class_id = %s",
                   (subject, class_id))
    subject_row = cursor.fetchone()
    subject_id  = subject_row[0] if subject_row else None

    for record in records:
        cursor.execute("""
            INSERT INTO attendance
            (student_id, subject_id, class_id, term, status, method, date, time, marked_by)
            VALUES (%s, %s, %s, %s, %s, 'manual', %s, %s, %s)
        """, (
            record['studentId'], subject_id, class_id, term,
            record['status'], date, datetime.now().strftime('%H:%M:%S'),
            teacher['id']
        ))
    db.commit()

    return jsonify({ 'success': True }), 200


def get_records():
    class_id = request.args.get('classId')
    subject  = request.args.get('subject')
    term     = request.args.get('term')
    date     = request.args.get('date')
    page     = int(request.args.get('page', 1))
    per_page = 20

    db     = get_db()
    cursor = db.cursor(dictionary=True)

    query  = """
        SELECT u.name, s.roll_no, sub.name as subject,
               a.date, a.time, a.status, a.term, a.method
        FROM attendance a
        JOIN students s   ON a.student_id  = s.id
        JOIN users u      ON s.user_id     = u.id
        JOIN subjects sub ON a.subject_id  = sub.id
        WHERE a.class_id = %s
    """
    params = [class_id]

    if term:
        query  += " AND a.term = %s"
        params.append(term)
    if date:
        query  += " AND a.date = %s"
        params.append(date)

    query += " ORDER BY a.date DESC, a.time DESC"
    query += f" LIMIT {per_page} OFFSET {(page-1)*per_page}"

    cursor.execute(query, params)
    records = cursor.fetchall()

    return jsonify({ 'records': records, 'page': page }), 200


def export_excel():
    class_id = request.args.get('classId')
    subject  = request.args.get('subject')
    term     = request.args.get('term')
    from_date = request.args.get('from')
    to_date   = request.args.get('to')

    db     = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT u.name as student_name, s.roll_no,
               sub.name as subject, a.term,
               a.date, a.time, a.status, a.method
        FROM attendance a
        JOIN students s   ON a.student_id  = s.id
        JOIN users u      ON s.user_id     = u.id
        JOIN subjects sub ON a.subject_id  = sub.id
        WHERE a.class_id = %s AND a.term = %s
          AND a.date BETWEEN %s AND %s
        ORDER BY a.date, u.name
    """, (class_id, term, from_date, to_date))

    records = cursor.fetchall()

    # Generate Excel file in memory
    excel_buffer = generate_excel(records, term)

    return send_file(
        excel_buffer,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'attendance_{term}_{from_date}_to_{to_date}.xlsx'
    )
```

---

## Excel Export Utility

```python
# utils/excel_export.py
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
import io

def generate_excel(records, term):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"{term.title()} Term Attendance"

    # ── Header styling ──
    header_fill = PatternFill("solid", fgColor="1F3864")
    header_font = Font(bold=True, color="FFFFFF", size=11)
    border = Border(
        left=Side(style='thin'), right=Side(style='thin'),
        top=Side(style='thin'), bottom=Side(style='thin')
    )

    # ── Title row ──
    ws.merge_cells('A1:H1')
    ws['A1'] = f"AI Attendance System — {term.title()} Term Attendance Report"
    ws['A1'].font = Font(bold=True, size=14, color="1F3864")
    ws['A1'].alignment = Alignment(horizontal='center')

    # ── Column headers ──
    headers = ['#', 'Student Name', 'Roll No', 'Subject', 'Term', 'Date', 'Time', 'Status']
    for col, header in enumerate(headers, 1):
        cell = ws.cell(row=2, column=col, value=header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal='center')
        cell.border = border

    # ── Column widths ──
    widths = [5, 25, 20, 20, 12, 15, 10, 12]
    for i, width in enumerate(widths, 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = width

    # ── Data rows ──
    for row_num, record in enumerate(records, 3):
        values = [
            row_num - 2,
            record['student_name'],
            record['roll_no'],
            record['subject'],
            record['term'].title(),
            str(record['date']),
            str(record['time']),
            record['status'].title()
        ]
        for col, value in enumerate(values, 1):
            cell = ws.cell(row=row_num, column=col, value=value)
            cell.border = border
            cell.alignment = Alignment(horizontal='center')

            # Color Present green, Absent red
            if col == 8:
                if value == 'Present':
                    cell.fill = PatternFill("solid", fgColor="D4EDDA")
                    cell.font = Font(color="155724", bold=True)
                else:
                    cell.fill = PatternFill("solid", fgColor="F8D7DA")
                    cell.font = Font(color="721C24", bold=True)

            # Alternate row shading
            elif row_num % 2 == 0:
                cell.fill = PatternFill("solid", fgColor="EAF0FB")

    # Return as in-memory buffer (no file saved to disk)
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer
```

---

## Dashboard Controller

```python
# controllers/dashboard_controller.py
from flask import jsonify
from flask_jwt_extended import get_jwt_identity
from models.db import get_db
from datetime import date

def get_stats():
    db     = get_db()
    cursor = db.cursor(dictionary=True)
    today  = date.today()

    # Total students
    cursor.execute("SELECT COUNT(*) as total FROM students")
    total_students = cursor.fetchone()['total']

    # Present today
    cursor.execute("""
        SELECT COUNT(DISTINCT student_id) as present
        FROM attendance
        WHERE date = %s AND status = 'present'
    """, (today,))
    present_today = cursor.fetchone()['present']

    # Absent today
    absent_today = total_students - present_today

    # Students below 75%
    cursor.execute("""
        SELECT COUNT(*) as short FROM (
            SELECT student_id,
                   SUM(status='present') / COUNT(*) * 100 as pct
            FROM attendance
            GROUP BY student_id
            HAVING pct < 75
        ) t
    """)
    short_count = cursor.fetchone()['short']

    return jsonify({
        'totalStudents': total_students,
        'presentToday':  present_today,
        'absentToday':   absent_today,
        'shortAttendance': short_count
    }), 200


def get_short_attendance():
    db     = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT u.name, s.roll_no,
               ROUND(SUM(a.status='present') / COUNT(*) * 100, 1) as percentage
        FROM attendance a
        JOIN students s ON a.student_id = s.id
        JOIN users u    ON s.user_id    = u.id
        GROUP BY s.id
        HAVING percentage < 75
        ORDER BY percentage ASC
    """)
    students = cursor.fetchall()

    return jsonify(students), 200


def get_weekly():
    db     = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT DAYNAME(date) as day,
               SUM(status='present') as present,
               SUM(status='absent')  as absent
        FROM attendance
        WHERE date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY date
        ORDER BY date
    """)
    weekly = cursor.fetchall()

    return jsonify(weekly), 200
```

---

## Student Routes

```python
# controllers/student_controller.py
from flask import request, jsonify
from models.db import get_db
from face_recognition_module.enroll import enroll_student_face
import bcrypt

def register_student():
    data = request.get_json()

    name     = data.get('name')
    roll_no  = data.get('rollNo')
    email    = data.get('email')
    password = data.get('password')
    class_id = data.get('classId')
    face_img = data.get('faceImage')     # base64

    db     = get_db()
    cursor = db.cursor()

    # Hash password
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    # Insert into users table
    cursor.execute(
        "INSERT INTO users (name, email, password, role) VALUES (%s, %s, %s, 'student')",
        (name, email, hashed)
    )
    user_id = cursor.lastrowid

    # Insert into students table
    cursor.execute(
        "INSERT INTO students (user_id, roll_no, class_id) VALUES (%s, %s, %s)",
        (user_id, roll_no, class_id)
    )
    student_id = cursor.lastrowid
    db.commit()

    # Enroll face
    success, message = enroll_student_face(student_id, face_img)

    if not success:
        return jsonify({ 'error': message }), 400

    return jsonify({ 'success': True, 'studentId': student_id }), 201


def get_all_students():
    class_id = request.args.get('classId')

    db     = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("""
        SELECT s.id, u.name, s.roll_no, s.enrolled_at
        FROM students s
        JOIN users u ON s.user_id = u.id
        WHERE s.class_id = %s
        ORDER BY s.roll_no
    """, (class_id,))

    students = cursor.fetchall()
    return jsonify(students), 200
```

---

## requirements.txt

```
flask==3.0.0
flask-cors==4.0.0
flask-jwt-extended==4.6.0
mysql-connector-python==8.3.0
opencv-python==4.9.0.80
face-recognition==1.3.0
dlib==19.24.2
bcrypt==4.1.2
openpyxl==3.1.2
pandas==2.2.0
numpy==1.26.0
Pillow==10.2.0
```

---

## Installation & Run

```bash
# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

# Install all packages
pip install -r requirements.txt

# Setup database
mysql -u root -p < database/schema.sql

# Run server
python app.py
# Server runs at: http://localhost:5000
```

---

## Quick API Testing (Postman)

```
LOGIN:
POST http://localhost:5000/api/auth/login
Body: { "email": "teacher@uni.edu", "password": "pass123", "role": "teacher" }

REGISTER STUDENT:
POST http://localhost:5000/api/students/register
Headers: Authorization: Bearer <token>
Body: { "name": "Ahmed", "rollNo": "BSCS-E1-01", "email": "ahmed@uni.edu",
        "password": "pass123", "classId": 1, "faceImage": "<base64>" }

RECOGNIZE FACE:
POST http://localhost:5000/api/attendance/recognize
Headers: Authorization: Bearer <token>
Body: { "image": "<base64>", "classId": 1, "term": "mid", "subject": "SE" }

EXPORT EXCEL:
GET http://localhost:5000/api/attendance/export?classId=1&term=mid&from=2026-01-01&to=2026-05-25
Headers: Authorization: Bearer <token>
```
