# AI-Based Face Recognition Attendance System
# Frontend Design Document (React.js + Tailwind CSS)

---

## Tech Stack
- React.js 18
- Tailwind CSS
- React Router DOM (navigation)
- Axios (API calls)
- Chart.js / Recharts (attendance graphs)
- React Webcam (camera access)
- React Hot Toast (notifications)
- Lucide React (icons)

---

## Color Theme

```css
Primary Blue:     #2563EB
Dark Blue:        #1E40AF
Light Blue:       #DBEAFE
Success Green:    #16A34A
Warning Orange:   #EA580C
Danger Red:       #DC2626
Background:       #F8FAFC
Sidebar:          #1E293B (dark navy)
Sidebar Text:     #94A3B8
White Card:       #FFFFFF
Border:           #E2E8F0
Text Primary:     #0F172A
Text Secondary:   #64748B
```

---

## Pages & Components List

```
src/
├── App.jsx
├── main.jsx
├── index.css
│
├── pages/
│   ├── Login.jsx                    (shared login for teacher + student)
│   ├── teacher/
│   │   ├── Dashboard.jsx            (teacher home)
│   │   ├── TakeAttendance.jsx       (webcam + face recognition)
│   │   ├── ManualAttendance.jsx     (manual marking)
│   │   ├── AttendanceRecords.jsx    (view all records with filters)
│   │   ├── Students.jsx             (manage students)
│   │   ├── RegisterStudent.jsx      (enroll new student + face)
│   │   └── ExportAttendance.jsx     (export to Excel)
│   │
│   └── student/
│       ├── StudentDashboard.jsx     (student home)
│       └── MyAttendance.jsx         (view own attendance)
│
├── components/
│   ├── Sidebar.jsx                  (navigation sidebar)
│   ├── Navbar.jsx                   (top bar)
│   ├── ProtectedRoute.jsx           (auth guard)
│   ├── AttendanceTable.jsx          (reusable table)
│   ├── StatCard.jsx                 (dashboard stat boxes)
│   ├── AttendanceChart.jsx          (bar/pie chart)
│   ├── WebcamCapture.jsx            (webcam component)
│   └── AlertBadge.jsx               (short attendance warning)
│
├── context/
│   └── AuthContext.jsx              (login state, JWT token)
│
├── api/
│   └── axios.js                     (base axios config with token)
│
└── utils/
    └── helpers.js                   (date formatting, % calculation)
```

---

## Page 1 — Login Page (Login.jsx)

### Layout:
- Split screen: Left side = dark navy with project logo + name, Right side = white login form
- Center of right side: Login card

### UI Elements:
```
LEFT SIDE (dark #1E293B):
  - Logo icon (camera/face icon)
  - "AI Attendance System" title
  - "University of Sahiwal" subtitle
  - Small decorative face-scan animation (CSS only)

RIGHT SIDE (white):
  - "Welcome Back" heading
  - Role selector: [ Teacher ] [ Student ] (toggle buttons)
  - Email input field
  - Password input field
  - "Login" button (blue, full width)
  - Error message (red, if wrong credentials)
```

### API Call:
```javascript
POST /api/auth/login
Body: { email, password, role }
Response: { token, user: { id, name, role } }

// Save to localStorage:
localStorage.setItem('token', token)
localStorage.setItem('user', JSON.stringify(user))
```

---

## Page 2 — Teacher Dashboard (Dashboard.jsx)

### Layout:
- Left: Sidebar (fixed, dark navy)
- Right: Main content area

### Sidebar Links:
```
- Dashboard          (Home icon)
- Take Attendance    (Camera icon)
- Manual Attendance  (Edit icon)
- Attendance Records (List icon)
- Students           (Users icon)
- Register Student   (UserPlus icon)
- Export             (Download icon)
- Logout             (LogOut icon)
```

### Dashboard Main Content:
```
TOP ROW — 4 Stat Cards:
┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ Total       │ │ Present     │ │ Absent      │ │ Short       │
│ Students    │ │ Today       │ │ Today       │ │ Attendance  │
│    142      │ │    118      │ │     24      │ │     8       │
└─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘

MIDDLE ROW:
┌──────────────────────────┐  ┌─────────────────────────┐
│  Weekly Attendance Chart │  │  Term Attendance Summary │
│  (Bar chart - Recharts)  │  │  Mid Term:  78%          │
│                          │  │  Final Term: 82%         │
└──────────────────────────┘  └─────────────────────────┘

BOTTOM ROW:
┌─────────────────────────────────────────────────────────┐
│  Students with Short Attendance (below 75%)             │
│  Name          Roll No      Attendance%   Status        │
│  Ahmed Ali     BSCS-E1-..   68%          ⚠️ Warning    │
└─────────────────────────────────────────────────────────┘
```

### API Calls:
```javascript
GET /api/dashboard/stats
Response: { totalStudents, presentToday, absentToday, shortAttendance }

GET /api/dashboard/weekly
Response: [{ day: "Mon", present: 40, absent: 5 }, ...]

GET /api/dashboard/short-attendance
Response: [{ name, rollNo, percentage }, ...]
```

---

## Page 3 — Take Attendance (TakeAttendance.jsx)

### Layout:
- This is the MAIN feature page
- Full page with webcam feed in center

### UI Elements:
```
TOP: Class selector dropdown + Term selector (Mid Term / Final Term)
     Subject input + Date (auto today) + Time (auto current)
     [ Start Attendance Session ] button

CENTER:
┌────────────────────────────────────┐
│                                    │
│         WEBCAM LIVE FEED           │
│    (React Webcam component)        │
│                                    │
│  Green box around detected face    │
│  "Ali Salman — MARKED ✓" overlay  │
│                                    │
└────────────────────────────────────┘
  Status: "Scanning... 3 students marked"

BOTTOM: Live attendance list (real-time updating)
┌──────────────────────────────────────────────┐
│ Roll No      Name          Time      Status  │
│ BSCS-E1-01  Ahmed Ali     09:02     ✓ Present│
│ BSCS-E1-02  Sara Khan     09:03     ✓ Present│
│ BSCS-E1-05  Usman Tariq   —         ✗ Absent │
└──────────────────────────────────────────────┘
[ End Session & Save ] button
```

### How It Works (Frontend Side):
```javascript
// 1. Capture frame from webcam every 2 seconds
// 2. Send base64 image to backend
// 3. Backend returns recognized student info
// 4. Update live attendance list

const captureAndSend = async () => {
  const imageSrc = webcamRef.current.getScreenshot() // base64
  const res = await axios.post('/api/attendance/recognize', {
    image: imageSrc,
    classId,
    term,
    subject
  })
  // res.data = { studentId, name, rollNo, time }
  updateAttendanceList(res.data)
}

useEffect(() => {
  if (sessionActive) {
    const interval = setInterval(captureAndSend, 2000)
    return () => clearInterval(interval)
  }
}, [sessionActive])
```

### API Calls:
```javascript
POST /api/attendance/recognize
Body: { image (base64), classId, term, subject, date }
Response: { studentId, name, rollNo, time, status }

POST /api/attendance/end-session
Body: { classId, term, subject, date, records: [...] }
Response: { success, totalMarked }
```

---

## Page 4 — Manual Attendance (ManualAttendance.jsx)

### UI Elements:
```
TOP: Class selector + Subject + Term + Date picker

TABLE:
┌──────────────────────────────────────────────────────┐
│ #  │ Roll No      │ Student Name  │ Status           │
│ 1  │ BSCS-E1-01  │ Ahmed Ali     │ [Present][Absent]│
│ 2  │ BSCS-E1-02  │ Sara Khan     │ [Present][Absent]│
│ 3  │ BSCS-E1-03  │ Usman Tariq   │ [Present][Absent]│
└──────────────────────────────────────────────────────┘

Bottom: [ Mark All Present ] [ Save Attendance ] buttons
```

### API Calls:
```javascript
GET /api/students?classId=1
Response: [{ id, name, rollNo }, ...]

POST /api/attendance/manual
Body: { classId, subject, term, date, records: [
  { studentId, status: "present" or "absent" }
]}
Response: { success }
```

---

## Page 5 — Attendance Records (AttendanceRecords.jsx)

### UI Elements:
```
FILTER BAR:
[ Class ▼ ] [ Subject ▼ ] [ Term ▼ ] [ Date: ______ ] [ Search Student ]
[ Apply Filters ] button

TABLE:
┌────────────────────────────────────────────────────────────────┐
│ Roll No     │ Name        │ Subject  │ Date       │ Time  │ Status │
│ BSCS-E1-01 │ Ahmed Ali   │ SE       │ 25-05-2026 │ 09:02 │ ✓      │
│ BSCS-E1-02 │ Sara Khan   │ SE       │ 25-05-2026 │ 09:03 │ ✓      │
│ BSCS-E1-05 │ Usman Tariq │ SE       │ 25-05-2026 │ —     │ ✗      │
└────────────────────────────────────────────────────────────────┘

Pagination: [ < ] 1 2 3 ... [ > ]
```

### API Calls:
```javascript
GET /api/attendance/records?classId=1&subject=SE&term=mid&date=2026-05-25
Response: {
  records: [{ rollNo, name, subject, date, time, status }],
  total, page, pages
}
```

---

## Page 6 — Register Student (RegisterStudent.jsx)

### UI Elements:
```
FORM:
┌─────────────────────────────────────┐
│  Student Name:  [________________]  │
│  Roll Number:   [________________]  │
│  Email:         [________________]  │
│  Password:      [________________]  │
│  Class:         [ Select Class ▼ ]  │
│                                     │
│  FACE ENROLLMENT:                   │
│  ┌─────────────────────────────┐   │
│  │   [ Open Camera ]           │   │
│  │   Webcam feed here          │   │
│  │   [ Capture Face Photo ]    │   │
│  │   ✓ Face captured!          │   │
│  └─────────────────────────────┘   │
│                                     │
│  [ Register Student ] button        │
└─────────────────────────────────────┘
```

### API Calls:
```javascript
POST /api/students/register
Body: FormData {
  name, rollNo, email, password, classId,
  faceImage (base64 or file)
}
Response: { success, studentId }
```

---

## Page 7 — Export Attendance (ExportAttendance.jsx)

### UI Elements:
```
┌──────────────────────────────────────┐
│  Export Attendance to Excel          │
│                                      │
│  Class:    [ Select ▼ ]              │
│  Subject:  [ Select ▼ ]              │
│  Term:     [ Mid Term / Final Term ] │
│  From Date: [________]               │
│  To Date:   [________]               │
│                                      │
│  [ Preview ]                         │
│                                      │
│  PREVIEW TABLE (first 5 rows)        │
│  ...                                 │
│                                      │
│  [ Download Excel File ] button      │
└──────────────────────────────────────┘
```

### API Call:
```javascript
GET /api/attendance/export?classId=1&subject=SE&term=mid&from=2026-01-01&to=2026-05-25
Response: Excel file (blob download)

// Frontend download:
const res = await axios.get('/api/attendance/export', {
  params: { classId, subject, term, from, to },
  responseType: 'blob'
})
const url = window.URL.createObjectURL(new Blob([res.data]))
const link = document.createElement('a')
link.href = url
link.setAttribute('download', 'attendance.xlsx')
link.click()
```

---

## Page 8 — Student Dashboard (StudentDashboard.jsx)

### UI Elements:
```
TOP: Welcome, [Student Name]!

STAT CARDS:
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Overall      │  │ Mid Term     │  │ Final Term   │
│ Attendance   │  │ Attendance   │  │ Attendance   │
│    82%       │  │    78%       │  │    86%       │
└──────────────┘  └──────────────┘  └──────────────┘

WARNING (if below 75%):
⚠️ "Your attendance is below 75%. You may be ineligible for exams."

TABLE: Subject-wise attendance breakdown
┌──────────────────────────────────────────────┐
│ Subject        │ Present │ Absent │ Percentage │
│ Software Eng.  │   18    │   2    │   90%      │
│ Database       │   14    │   6    │   70% ⚠️  │
└──────────────────────────────────────────────┘
```

### API Calls:
```javascript
GET /api/student/attendance-summary
Response: {
  overall, midTerm, finalTerm,
  subjects: [{ subject, present, absent, percentage }]
}
```

---

## Reusable Components

### StatCard.jsx
```jsx
// Props: title, value, icon, color
<StatCard
  title="Total Students"
  value={142}
  icon={<Users />}
  color="blue"
/>
```

### AttendanceTable.jsx
```jsx
// Props: records, columns, loading
<AttendanceTable
  records={records}
  columns={['rollNo','name','date','time','status']}
  loading={false}
/>
```

### WebcamCapture.jsx
```jsx
// Props: onCapture (callback with base64 image)
<WebcamCapture onCapture={(img) => handleCapture(img)} />
```

---

## Auth Flow

```javascript
// AuthContext.jsx
// On Login:
// 1. POST /api/auth/login
// 2. Save JWT token to localStorage
// 3. Decode token to get role (teacher/student)
// 4. Redirect to /teacher/dashboard OR /student/dashboard

// ProtectedRoute.jsx
// Check localStorage for token
// If no token → redirect to /login
// If role mismatch → redirect to correct dashboard
```

---

## React Router Setup (App.jsx)

```jsx
<Routes>
  <Route path="/" element={<Login />} />
  <Route path="/login" element={<Login />} />

  {/* Teacher Routes */}
  <Route path="/teacher" element={<ProtectedRoute role="teacher" />}>
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="take-attendance" element={<TakeAttendance />} />
    <Route path="manual-attendance" element={<ManualAttendance />} />
    <Route path="records" element={<AttendanceRecords />} />
    <Route path="students" element={<Students />} />
    <Route path="register-student" element={<RegisterStudent />} />
    <Route path="export" element={<ExportAttendance />} />
  </Route>

  {/* Student Routes */}
  <Route path="/student" element={<ProtectedRoute role="student" />}>
    <Route path="dashboard" element={<StudentDashboard />} />
    <Route path="my-attendance" element={<MyAttendance />} />
  </Route>
</Routes>
```

---

## Axios Base Config (api/axios.js)

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
})

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
```

---

## Installation Commands

```bash
# Create React app
npx create-react-app attendance-frontend
cd attendance-frontend

# Install all dependencies
npm install react-router-dom axios recharts react-webcam react-hot-toast lucide-react

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Run
npm start
```
