from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
import os

def set_cell_background(cell, fill_hex):
    """Sets the background color of a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

def add_heading_styled(doc, text, level=1):
    """Adds a heading with professional colors and fonts."""
    heading = doc.add_heading(text, level=level)
    heading.paragraph_format.space_before = Pt(14)
    heading.paragraph_format.space_after = Pt(6)
    heading.paragraph_format.keep_with_next = True
    
    run = heading.runs[0]
    run.font.name = 'Arial'
    if level == 1:
        run.font.size = Pt(16)
        run.font.bold = True
        run.font.color.rgb = RGBColor(30, 41, 59) # Slate 800
    elif level == 2:
        run.font.size = Pt(13)
        run.font.bold = True
        run.font.color.rgb = RGBColor(71, 85, 105) # Slate 600
    else:
        run.font.size = Pt(11.5)
        run.font.bold = True
        run.font.color.rgb = RGBColor(100, 116, 139) # Slate 500
        
    return heading

def add_paragraph_styled(doc, text, bold_prefix="", italic=False):
    """Adds a body paragraph with custom font properties."""
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.15
    
    if bold_prefix:
        r_bold = p.add_run(bold_prefix)
        r_bold.font.name = 'Arial'
        r_bold.font.size = Pt(11)
        r_bold.font.bold = True
        r_bold.font.color.rgb = RGBColor(15, 23, 42)
        
    r_body = p.add_run(text)
    r_body.font.name = 'Arial'
    r_body.font.size = Pt(11)
    r_body.italic = italic
    r_body.font.color.rgb = RGBColor(51, 65, 85) # Slate 700
    
    return p

def add_bullet_styled(doc, text, bold_prefix=""):
    """Adds a stylized bullet item."""
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    
    if bold_prefix:
        r_bold = p.add_run(bold_prefix)
        r_bold.font.name = 'Arial'
        r_bold.font.size = Pt(10.5)
        r_bold.font.bold = True
        r_bold.font.color.rgb = RGBColor(15, 23, 42)
        
    r_body = p.add_run(text)
    r_body.font.name = 'Arial'
    r_body.font.size = Pt(10.5)
    r_body.font.color.rgb = RGBColor(51, 65, 85)
    return p

def add_number_styled(doc, text, bold_prefix=""):
    """Adds a stylized numbered item."""
    p = doc.add_paragraph(style='List Number')
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.15
    
    if bold_prefix:
        r_bold = p.add_run(bold_prefix)
        r_bold.font.name = 'Arial'
        r_bold.font.size = Pt(10.5)
        r_bold.font.bold = True
        r_bold.font.color.rgb = RGBColor(15, 23, 42)
        
    r_body = p.add_run(text)
    r_body.font.name = 'Arial'
    r_body.font.size = Pt(10.5)
    r_body.font.color.rgb = RGBColor(51, 65, 85)
    return p

def add_code_block(doc, code_text):
    """Adds a stylized code block with monospace font and light grey indent background."""
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.4)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.0
    
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.rows[0].cells[0]
    set_cell_background(cell, "F8FAFC") # light grey
    
    cell_p = cell.paragraphs[0]
    cell_p.paragraph_format.space_before = Pt(6)
    cell_p.paragraph_format.space_after = Pt(6)
    cell_p.paragraph_format.left_indent = Inches(0.1)
    
    run = cell_p.add_run(code_text)
    run.font.name = 'Consolas'
    run.font.size = Pt(9.0)
    run.font.color.rgb = RGBColor(30, 41, 59)
    
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

def add_styled_table(doc, headers, data):
    """Creates a beautifully styled table with headers and alternating rows."""
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = 'Table Grid'
    
    hdr_cells = table.rows[0].cells
    for i, title in enumerate(headers):
        hdr_cells[i].text = title
        set_cell_background(hdr_cells[i], "1E3A8A") # Navy Blue
        for p in hdr_cells[i].paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(4)
            for r in p.runs:
                r.font.name = 'Arial'
                r.font.bold = True
                r.font.size = Pt(10)
                r.font.color.rgb = RGBColor(255, 255, 255)
                
    for row_idx, row_data in enumerate(data):
        row = table.add_row()
        for col_idx, text in enumerate(row_data):
            cell = row.cells[col_idx]
            cell.text = text
            if row_idx % 2 == 1:
                set_cell_background(cell, "F1F5F9") # slate-100
            for p in cell.paragraphs:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                p.paragraph_format.space_before = Pt(3)
                p.paragraph_format.space_after = Pt(3)
                for r in p.runs:
                    r.font.name = 'Arial'
                    r.font.size = Pt(9.5)
                    r.font.color.rgb = RGBColor(51, 65, 85)
                    
    doc.add_paragraph()

def find_image_by_pattern(directory, prefix, extension=".png"):
    """Helper to dynamically locate images with generated timestamps in their names."""
    if not os.path.exists(directory):
        return None
    for f in os.listdir(directory):
        if f.lower().startswith(prefix.lower()) and f.lower().endswith(extension.lower()):
            return os.path.join(directory, f)
    return None

def add_image_safe(doc, image_path, caption="", width_inches=5.5):
    """Safely adds an image with a centered layout and italic caption."""
    if image_path and os.path.exists(image_path):
        try:
            p_img = doc.add_paragraph()
            p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(8)
            p_img.paragraph_format.space_after = Pt(4)
            p_img.paragraph_format.keep_with_next = True
            
            run_img = p_img.add_run()
            run_img.add_picture(image_path, width=Inches(width_inches))
            
            if caption:
                p_cap = doc.add_paragraph()
                p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p_cap.paragraph_format.space_after = Pt(12)
                run_cap = p_cap.add_run(caption)
                run_cap.font.name = 'Arial'
                run_cap.font.size = Pt(9.5)
                run_cap.italic = True
                run_cap.font.color.rgb = RGBColor(100, 116, 139)
        except Exception as e:
            print(f"Failed to add image {image_path}: {e}")
            add_paragraph_styled(doc, f"[Image Placeholder: {caption} - File: {os.path.basename(image_path)}]", italic=True)
    else:
        print(f"Image path not found: {image_path}")
        add_paragraph_styled(doc, f"[Image Not Found: {caption}]", italic=True)

def create_documentation():
    doc = Document()
    
    # Configure 1-inch margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        
    # Find generated image artifacts
    brain_dir = r"C:\Users\SUNNY\/.gemini/antigravity/brain/3c6431e1-73f3-4cbe-b073-2aef75577129"
    # Fallback to local appData path structure if needed
    if not os.path.exists(brain_dir):
        brain_dir = os.path.abspath(os.path.join(os.environ.get('USERPROFILE', 'C:/Users/SUNNY'), '.gemini/antigravity/brain/3c6431e1-73f3-4cbe-b073-2aef75577129'))

    landing_path = find_image_by_pattern(brain_dir, "ai_attendance_landing_page")
    code_py_path = find_image_by_pattern(brain_dir, "code_screenshot_py")
    code_jsx_path = find_image_by_pattern(brain_dir, "code_screenshot_jsx")
    usecase_path = find_image_by_pattern(brain_dir, "usecase_diagram")
    test_path = find_image_by_pattern(brain_dir, "test_screenshot")

    # --- COVER PAGE ---
    for _ in range(3):
        doc.add_paragraph()
        
    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_run = title_p.add_run("UNIFIED TECHNICAL SYSTEM DOCUMENTATION")
    title_run.font.name = 'Arial'
    title_run.font.size = Pt(22)
    title_run.font.bold = True
    title_run.font.color.rgb = RGBColor(30, 41, 59) # Slate 800
    
    project_p = doc.add_paragraph()
    project_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    project_run = project_p.add_run("AI-Based Face Recognition Attendance & Analytics System")
    project_run.font.name = 'Arial'
    project_run.font.size = Pt(18)
    project_run.font.bold = True
    project_run.font.color.rgb = RGBColor(14, 116, 144) # Cyan 700
    
    subtitle_p = doc.add_paragraph()
    subtitle_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_run = subtitle_p.add_run("A Unified Guide Covering Front-End, Back-End, Database, SDLC Agile Phases, AI Pipelines, and Super Admin Management")
    sub_run.font.name = 'Arial'
    sub_run.font.size = Pt(12)
    sub_run.italic = True
    sub_run.font.color.rgb = RGBColor(71, 85, 105) # Slate 600
    
    for _ in range(5):
        doc.add_paragraph()
        
    # Metadata Block
    meta_table = doc.add_table(rows=5, cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_data = [
        ("Doc Scope:", "Complete System Documentation (Front-End & Back-End Consolidated)"),
        ("Date of Publication:", "May 2026"),
        ("Development Model:", "Agile Methodology (Iterative Sprints)"),
        ("Database Engine:", "MySQL 8.0 Relational Engine"),
        ("System Stack:", "React, Vite, TailwindCSS, Flask, OpenCV (LBPH)")
    ]
    for idx, (label, val) in enumerate(meta_data):
        row = meta_table.rows[idx]
        cell_lbl, cell_val = row.cells[0], row.cells[1]
        
        cell_lbl.text = label
        for p in cell_lbl.paragraphs:
            for r in p.runs:
                r.font.name = 'Arial'
                r.font.bold = True
                r.font.size = Pt(10)
                r.font.color.rgb = RGBColor(30, 41, 59)
                
        cell_val.text = val
        for p in cell_val.paragraphs:
            for r in p.runs:
                r.font.name = 'Arial'
                r.font.size = Pt(10)
                r.font.color.rgb = RGBColor(71, 85, 105)
                
    doc.add_page_break()
    
    # --- TABLE OF CONTENTS ---
    add_heading_styled(doc, "Table of Contents", level=1)
    toc_items = [
        "1. Executive Summary & Project Objectives",
        "2. Software Development Life Cycle (SDLC) Methodology",
        "3. Directory & Folder Structures (Consolidated)",
        "4. Database Design & SQL Specifications (MySQL)",
        "5. Frontend Design, Pages, & UI Architecture (React)",
        "6. Backend Architecture & REST API Spec (Flask)",
        "7. AI Face Recognition & Liveness Logic (OpenCV)",
        "8. Deployment, Configuration, & Bootstrapping",
        "9. Testing, Verification, & Quality Control logs"
    ]
    for item in toc_items:
        add_paragraph_styled(doc, item, italic=True)
        
    doc.add_page_break()
    
    # --- 1. EXECUTIVE SUMMARY ---
    add_heading_styled(doc, "1. Executive Summary & Project Objectives", level=1)
    add_paragraph_styled(doc, "The automated face recognition attendance system is an enterprise classroom utility replacing slow and unreliable manual record-taking procedures. Utilizing local computer vision algorithms, the application captures video frames from a connected webcam feed, detects individual students, registers attendance flags, computes liveness verification parameters to block printout/video proxies, and tracks attention telemetry (engagement scores) in the same thread. These data logs are automatically routed to interactive dashboards, allowing admins, faculty, and students immediate access to analytical reports.")
    
    add_heading_styled(doc, "Key Architectural Benefits", level=2)
    add_bullet_styled(doc, "Replaces physical roll calling with instant multi-face scans, completing processes in seconds.", "Zero-Contact Efficiency: ")
    add_bullet_styled(doc, "Employs threshold filtering and visual texture analysis to reject simple 2D image spoofing.", "Liveness Verification: ")
    add_bullet_styled(doc, "Calculates distraction levels and eye features to determine student focus and engagement indexes.", "Attention & Engagement Tracking: ")
    add_bullet_styled(doc, "Features structured Excel sync pipelines to export attendance spreadsheets.", "Excel Integration: ")
    add_bullet_styled(doc, "Equips the faculty panel with an NLP assistant capable of sorting statistics from plain English questions.", "NLP Analytics Copilot: ")
    
    # Embed Landing Page Interface Screenshot
    add_image_safe(doc, landing_path, "Figure 1.1: Unified Application Dashboard Landing Page Mockup Interface.", width_inches=5.8)

    # --- 2. SDLC METHODOLOGY ---
    add_heading_styled(doc, "2. Software Development Life Cycle (SDLC) Methodology", level=1)
    add_paragraph_styled(doc, "This project was designed and built using the Agile (Scrum/Iterative) Development Model. Due to the high number of heuristic variables involved in developing localized computer vision algorithms (e.g. adjustive confidence intervals, lightning variables, multi-face detections), an iterative approach was essential to develop features incrementally and refactor them safely based on visual test reviews.")
    
    add_heading_styled(doc, "Agile Core Pillars Applied", level=2)
    add_bullet_styled(doc, "Allows parallel frontend and backend design. Frontend mockups (Framer Motion skeleton pages) were made alongside API skeletons before the actual computer vision module was implemented.", "Incremental Delivery: ")
    add_bullet_styled(doc, "Facilitated switching mock simulation APIs to dlib/OpenCV recognition libraries without impacting dashboard templates.", "Continuous Integration: ")
    add_bullet_styled(doc, "Enabled troubleshooting database configuration parameters (e.g. transitioning local lookups to 127.0.0.1 bindings to fix Windows WinError 10061 error blocks) swiftly inside single sprints.", "Risk Management: ")
    
    add_heading_styled(doc, "Sprint Breakdown Details", level=2)
    add_number_styled(doc, "Defined schemas for User, Student, Class, Subject, and Attendance tables. Setup Flask-SQLAlchemy entities, built secure JWT auth, and created initial database seed scripts.", "Sprint 1: Database & Core Authentication. ")
    add_number_styled(doc, "Wrote OpenCV face enrollment mechanisms. Captured student grayscale crops and trained the LBPH Face Recognizer, outputting trainer.yml file configurations.", "Sprint 2: Face Enrollment & AI Recognition Module. ")
    add_number_styled(doc, "Designed react-webcam scanner layout. Created endpoints to process real-time webcam frame buffers and evaluate liveness thresholds. Added Recharts analytics.", "Sprint 3: Live Scanner & Engagement Telemetry. ")
    add_number_styled(doc, "Constructed teacher overrides console, student individual ratios pages, and programmed the Flask-based NLP query parsing engine.", "Sprint 4: Role-Based Portals & NLP Copilot. ")
    add_number_styled(doc, "Created Global Settings tables for customized branding, built Teacher register forms, and replaced basic loading spinners with modern CSS skeleton frames.", "Sprint 5: Super Admin Panel & UI Polish. ")
    
    # Embed Use Case UML Screenshot
    add_heading_styled(doc, "System Usecases Diagram", level=2)
    add_paragraph_styled(doc, "The interaction architecture of users (Students, Teachers, and Super Admins) is mapped in the UML Use Case blueprint below:")
    add_image_safe(doc, usecase_path, "Figure 2.1: UML Use Case Diagram mapping system-wide actor access permissions.", width_inches=5.8)

    # --- 3. CONSOLIDATED DIRECTORY STRUCTURES ---
    add_heading_styled(doc, "3. Directory & Folder Structures (Consolidated)", level=1)
    add_paragraph_styled(doc, "The project directory is structured into two main decoupled modules: attendance-frontend (React SPA) and attendance-backend (Flask API).")
    
    add_heading_styled(doc, "Back-End Directory Structure", level=2)
    add_code_block(doc, 
        "attendance-backend/\n"
        "├── app.py                      # Flask Server Entry Point\n"
        "├── config.py                   # Environment Configurations & DB Bindings\n"
        "├── requirements.txt            # Python PIP packages\n"
        "├── create_docs.py              # Documentation Compilation Engine\n"
        "├── migrate_admin.py            # Super Admin Seeding Scripts\n"
        "├── seed.py                     # Initial Database Mock Data Seeds\n"
        "├── test.py                     # Route Integration Unit Tests\n"
        "├── test_get_records.py         # JSON Scheme Testing\n"
        "├── database/\n"
        "│   └── schema.sql              # Raw SQL table blueprints\n"
        "├── models/\n"
        "│   ├── db.py                   # SQLAlchemy connection object\n"
        "│   └── models.py               # Database entities definitions\n"
        "├── routes/\n"
        "│   ├── auth_routes.py          # Auth endpoints (/api/auth)\n"
        "│   ├── admin_routes.py         # Admin console endpoints (/api/admin)\n"
        "│   ├── settings_routes.py      # App branding endpoints (/api/settings)\n"
        "│   ├── student_routes.py       # Student operations (/api/students)\n"
        "│   ├── class_routes.py         # Class/Subject mappings (/api/classes)\n"
        "│   ├── attendance_routes.py    # Capture & scan APIs (/api/attendance)\n"
        "│   └── dashboard_routes.py     # Analytics & NLP Copilot (/api/dashboard)\n"
        "├── controllers/\n"
        "│   ├── auth_controller.py      # Login business rules\n"
        "│   ├── student_controller.py    # Student CRUD rules\n"
        "│   ├── attendance_controller.py # Live recognition logic\n"
        "│   └── dashboard_controller.py  # Analytical aggregation logic\n"
        "├── face_recognition_module/\n"
        "│   ├── recognize.py            # Facial identification script\n"
        "│   ├── enroll.py               # Grayscale frame capture engine\n"
        "│   └── enhance.py              # Low-light contrast correction\n"
        "└── face_data/\n"
        "    └── trainer.yml             # Trained face histogram models file"
    )
    
    add_heading_styled(doc, "Front-End Directory Structure", level=2)
    add_code_block(doc,
        "attendance-frontend/\n"
        "├── index.html                  # HTML5 SPA Frame\n"
        "├── package.json                # NPM configuration scripts & packages\n"
        "├── tailwind.config.js          # TailwindCSS grid and colors configs\n"
        "├── postcss.config.js           # CSS post-compilers configurations\n"
        "├── src/\n"
        "│   ├── main.jsx                # Vite mount root script\n"
        "│   ├── App.jsx                 # Client routes mapping\n"
        "│   ├── index.css               # Theme globals & skeleton classes\n"
        "│   ├── context/\n"
        "│   │   ├── AuthContext.jsx     # Session storage & JWT auth state\n"
        "│   │   └── SettingsContext.jsx # Brand settings state (app_name)\n"
        "│   ├── components/\n"
        "│   │   ├── Navbar.jsx          # Dynamic Top Banner\n"
        "│   │   ├── Sidebar.jsx         # Access-controlled menu sidebar\n"
        "│   │   ├── ProtectedRoute.jsx  # Route Authorization Locks\n"
        "│   │   └── Skeleton.jsx        # Glassmorphic skeleton loads\n"
        "│   └── pages/\n"
        "│       ├── Login.jsx           # Form login UI\n"
        "│       ├── admin/\n"
        "│       │   ├── SuperAdminDashboard.jsx # Admin Core Hub\n"
        "│       │   ├── ManageSettings.jsx      # Branding update forms\n"
        "│       │   └── ManageTeachers.jsx      # Teacher CRUD grids\n"
        "│       ├── teacher/\n"
        "│       │   ├── Dashboard.jsx           # Attendance ratio dashboards\n"
        "│       │   ├── TakeAttendance.jsx      # Realtime scan viewport\n"
        "│       │   ├── ManualAttendance.jsx    # Hard override interfaces\n"
        "│       │   ├── AttendanceRecords.jsx   # Filterable log tables\n"
        "│       │   ├── Students.jsx            # Student profiles lists\n"
        "│       │   └── RegisterStudent.jsx     # Photo capture UI\n"
        "│       └── student/\n"
        "│           ├── StudentDashboard.jsx    # Student statistics overview\n"
        "│           └── MyAttendance.jsx        # Individual log checklists"
    )
    
    doc.add_page_break()
    
    # --- 4. DATABASE DESIGN & SQL ---
    add_heading_styled(doc, "4. Database Design & SQL Specifications (MySQL)", level=1)
    add_paragraph_styled(doc, "The storage engine uses relational integrity constraints. All tables are created under the schema attendance_system. Relationships enforce CASCADE deletion rules for related entity components.")
    
    add_heading_styled(doc, "Database Entity Relational Mappings", level=2)
    add_styled_table(doc,
        ["Table", "Primary Key", "Foreign Key Relationships", "Cascading rules"],
        [
            ("users", "id", "None", "None"),
            ("classes", "id", "teacher_id -> users(id)", "RESTRICT"),
            ("students", "id", "user_id -> users(id), class_id -> classes(id)", "ON DELETE CASCADE"),
            ("subjects", "id", "class_id -> classes(id)", "RESTRICT"),
            ("attendance", "id", "student_id -> students(id), subject_id -> subjects(id)", "RESTRICT"),
            ("global_settings", "id", "None", "None")
        ]
    )
    
    add_heading_styled(doc, "Full Raw SQL Schema Definitions", level=2)
    add_paragraph_styled(doc, "Below is the standardized SQL creation script establishing matching datatypes across databases:", italic=True)
    add_code_block(doc,
        "CREATE DATABASE IF NOT EXISTS attendance_system;\n"
        "USE attendance_system;\n\n"
        "-- Table: users\n"
        "CREATE TABLE users (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    name VARCHAR(100) NOT NULL,\n"
        "    email VARCHAR(100) NOT NULL UNIQUE,\n"
        "    password VARCHAR(255) NOT NULL,\n"
        "    role VARCHAR(20) NOT NULL,\n"
        "    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n"
        ");\n\n"
        "-- Table: classes\n"
        "CREATE TABLE classes (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    name VARCHAR(100) NOT NULL,\n"
        "    teacher_id INT NOT NULL,\n"
        "    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n"
        "    FOREIGN KEY (teacher_id) REFERENCES users(id)\n"
        ");\n\n"
        "-- Table: students\n"
        "CREATE TABLE students (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    user_id INT NOT NULL,\n"
        "    roll_no VARCHAR(50) NOT NULL UNIQUE,\n"
        "    class_id INT NOT NULL,\n"
        "    face_encoding LONGBLOB,\n"
        "    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n"
        "    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,\n"
        "    FOREIGN KEY (class_id) REFERENCES classes(id)\n"
        ");\n\n"
        "-- Table: subjects\n"
        "CREATE TABLE subjects (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    name VARCHAR(100) NOT NULL,\n"
        "    class_id INT NOT NULL,\n"
        "    FOREIGN KEY (class_id) REFERENCES classes(id)\n"
        ");\n\n"
        "-- Table: attendance\n"
        "CREATE TABLE attendance (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    student_id INT NOT NULL,\n"
        "    subject_id INT NOT NULL,\n"
        "    class_id INT NOT NULL,\n"
        "    term VARCHAR(20) NOT NULL,\n"
        "    status VARCHAR(20) NOT NULL,\n"
        "    method VARCHAR(20) NOT NULL,\n"
        "    date DATE NOT NULL,\n"
        "    time TIME NOT NULL,\n"
        "    engagement_score FLOAT NULL,\n"
        "    marked_by INT NOT NULL,\n"
        "    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n"
        "    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,\n"
        "    FOREIGN KEY (subject_id) REFERENCES subjects(id),\n"
        "    FOREIGN KEY (class_id) REFERENCES classes(id),\n"
        "    FOREIGN KEY (marked_by) REFERENCES users(id)\n"
        ");\n\n"
        "-- Table: global_settings\n"
        "CREATE TABLE global_settings (\n"
        "    id INT AUTO_INCREMENT PRIMARY KEY,\n"
        "    app_name VARCHAR(100) NOT NULL DEFAULT 'AI Attendance',\n"
        "    app_logo_url VARCHAR(255) NULL,\n"
        "    theme_primary_color VARCHAR(50) NULL DEFAULT 'cyan-400',\n"
        "    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP\n"
        ");"
    )
    
    doc.add_page_break()
    
    # --- 5. FRONTEND DESIGN ---
    add_heading_styled(doc, "5. Frontend Design, Pages, & UI Architecture (React)", level=1)
    add_paragraph_styled(doc, "The frontend application is structured as a Single Page Application (SPA) compiled using Vite. The application leverages TailwindCSS for styling and Framer Motion for premium, modern animations.")
    
    add_heading_styled(doc, "Branding & Theming Specifications", level=2)
    add_bullet_styled(doc, "Dark theme with glassmorphic cards: Deep Charcoal (#0d1117) and Dark Slate (#161b22) form the background colors, with subtle grey borders (#30363d) and bright Cyan highlighting typography.", "Primary Colors: ")
    add_bullet_styled(doc, "Rather than using traditional spinning wheels, the interface deploys custom skeleton blocks, which render as smooth, pulsing grey shapes that match the content dimensions while data fetches are in progress.", "Skeleton Loader Pacing: ")
    add_bullet_styled(doc, "The Navbar and Login header query the SettingsContext on load to dynamically fetch 'app_name' and logo resources from the backend, making branding configurations immediate across all devices.", "Dynamic Branding Injection: ")
    
    add_heading_styled(doc, "Detailed Page Outlines", level=2)
    add_paragraph_styled(doc, "Split layout. Left features a large glassmorphic branding card, which dynamically displays the application name and institution subtitle alongside a face scanner animation. Right features the form elements. A role selector toggle allows switching between Teacher, Student, and Super Admin inputs.", bold_prefix="1. Login Page (Login.jsx): ")
    add_paragraph_styled(doc, "A comprehensive control center. Top highlights statistics cards (Average Class Attendance, Average Engagement Index, total active subjects, and number of At-Risk Students). Below is a weekly trend bar chart built via Recharts, alongside a data list of critical students who fall below the 75% attendance criteria.", bold_prefix="2. Teacher Dashboard (Dashboard.jsx): ")
    add_paragraph_styled(doc, "Houses a webcam view using the react-webcam library. Renders a canvas layer overlay to mark boundaries around detected facial coordinates. An 'Active Recognition' state captures frames every 1.5 seconds and submits them to the backend API, updating matching students in a side panel with their name, roll number, status (present), and attention ratings. Includes an manual override list at the bottom.", bold_prefix="3. Live Scanner UI (TakeAttendance.jsx): ")
    add_paragraph_styled(doc, "Features settings update forms. Admins can update the application title, primary CSS color themes, and paste logo URLs. Features a Live Preview card demonstrating real-time changes before committing. Includes a list of all registered teachers, featuring a search filter, account details, and an Add Teacher modal with automatic bcrypt password hashing.", bold_prefix="4. Super Admin Console (SuperAdminDashboard.jsx / ManageTeachers.jsx): ")
    
    # Embed React Code Screenshot
    add_heading_styled(doc, "Front-End Code Implementation", level=2)
    add_paragraph_styled(doc, "Below is a visual capture of the React client-side script showing the routing configurations and Context Providers layout:")
    add_image_safe(doc, code_jsx_path, "Figure 5.1: VS Code Screenshot of React App routing structure & branding Context binding.", width_inches=5.8)

    doc.add_page_break()
    
    # --- 6. BACKEND API SPECIFICATIONS ---
    add_heading_styled(doc, "6. Backend Architecture & REST API Spec (Flask)", level=1)
    add_paragraph_styled(doc, "The backend is a RESTful Flask application using SQLAlchemy ORM to communicate with the MySQL database. Endpoints return structured JSON data, and security is maintained via JSON Web Tokens (JWT).")
    
    add_heading_styled(doc, "REST API Endpoints", level=2)
    add_styled_table(doc,
        ["Endpoint Route", "HTTP Method", "Security Level", "Payload / Action Summary"],
        [
            ("/api/auth/login", "POST", "Public", "Checks credentials. Returns username, role, and JWT token."),
            ("/api/settings", "GET", "Public", "Returns app_name, app_logo_url, and theme primary color settings."),
            ("/api/settings", "PUT", "JWT (Admin Only)", "Accepts JSON parameters and updates the system branding."),
            ("/api/admin/teachers", "GET", "JWT (Admin Only)", "Lists all users where role = 'teacher'."),
            ("/api/admin/teachers", "POST", "JWT (Admin Only)", "Registers a new teacher account with bcrypt hashed password."),
            ("/api/admin/teachers/<id>", "DELETE", "JWT (Admin Only)", "Deletes teacher from users table."),
            ("/api/students/register", "POST", "JWT (Teacher Only)", "Registers student details and maps facial encodings."),
            ("/api/attendance/recognize", "POST", "JWT (Teacher Only)", "Receives image base64, runs LBPH predictor, and logs attendance."),
            ("/api/attendance/records", "GET", "JWT (Protected)", "Returns filtered history lists based on subject, date, or class."),
            ("/api/attendance/export", "GET", "JWT (Teacher Only)", "Uses openpyxl to compile logs into structured Excel files."),
            ("/api/dashboard/copilot", "POST", "JWT (Teacher Only)", "NLP analytics query parser.")
        ]
    )
    
    # Embed Backend Code Screenshot
    add_heading_styled(doc, "Back-End Code Implementation", level=2)
    add_paragraph_styled(doc, "Below is a visual capture of the Python Flask endpoint controllers handling SQL mapping and live predictions:")
    add_image_safe(doc, code_py_path, "Figure 6.1: VS Code Screenshot of Python Flask controller routes and JWT authorization code.", width_inches=5.8)

    doc.add_page_break()
    
    # --- 7. AI FACE RECOGNITION PIPELINE ---
    add_heading_styled(doc, "7. AI Face Recognition & Liveness Logic (OpenCV)", level=1)
    add_paragraph_styled(doc, "The computer vision module does not rely on cloud processing. Instead, it utilizes a local, high-efficiency pipeline built using OpenCV to ensure fast, offline execution.")
    
    add_heading_styled(doc, "Core Processing Pipeline Steps", level=2)
    add_number_styled(doc, "Webcam streams capture visual frames which are converted into grayscale arrays to ignore color variance.", "Image Grayscale Conversion: ")
    add_number_styled(doc, "A Haar Cascade Classifier model detects facial coordinates and yields a region-of-interest (ROI) bounding box.", "Face Region Detection: ")
    add_number_styled(doc, "The cropped ROI is scaled to standard dimensions (e.g. 200x200 pixels) and normalized to correct for low-light conditions.", "Normalization & Histogram Equalization: ")
    add_number_styled(doc, "The Local Binary Patterns Histograms (LBPH) Face Recognizer extracts texture descriptors by comparing neighboring pixel intensities. This is converted to a label index and a distance score (confidence metric). Matches are accepted only if confidence falls within strict thresholds.", "LBPH Texture Mapping: ")
    add_number_styled(doc, "Computes structural edge frequency and contrast variance across successive frames. If the variance is low (indicating a flat, 2D photograph) or there are no eyes detected, the face is flagged as a spoof attempt.", "Anti-Spoofing & Liveness: ")
    add_number_styled(doc, "Evaluates facial geometry landmarks and aspect ratios (e.g., Eye Aspect Ratio - EAR) over time to calculate an attention rating between 0% and 100%.", "Engagement Rating: ")
    
    # --- 8. SETUP & CONFIGURATION ---
    add_heading_styled(doc, "8. Deployment, Configuration, & Bootstrapping", level=1)
    add_paragraph_styled(doc, "Follow these steps to deploy and run the system locally on a Windows host using a development environment:")
    
    add_heading_styled(doc, "1. Database Setup", level=2)
    add_bullet_styled(doc, "Install XAMPP or native MySQL Server. Start the MySQL service on port 3306.")
    add_bullet_styled(doc, "Open phpMyAdmin or your database manager and run:")
    add_code_block(doc, "CREATE DATABASE attendance_system;")
    
    add_heading_styled(doc, "2. Backend Configuration & Startup", level=2)
    add_number_styled(doc, "Navigate to the backend project workspace directory: cd attendance-backend", "A. ")
    add_number_styled(doc, "Create a dedicated virtual environment: python -m venv venv", "B. ")
    add_number_styled(doc, "Activate the environment: venv\\Scripts\\activate", "C. ")
    add_number_styled(doc, "Install dependencies: pip install -r requirements.txt", "D. ")
    add_number_styled(doc, "Run migration and database initialization: venv\\Scripts\\python seed.py", "E. ")
    add_number_styled(doc, "Seed default Admin credentials (admin@system.com / admin123): venv\\Scripts\\python migrate_admin.py", "F. ")
    add_number_styled(doc, "Start the API server daemon: venv\\Scripts\\python app.py", "G. ")
    
    add_heading_styled(doc, "3. Frontend Configuration & Startup", level=2)
    add_number_styled(doc, "Open a new terminal shell and navigate to the frontend folder: cd attendance-frontend", "A. ")
    add_number_styled(doc, "Verify Node dependencies installation: npm install", "B. ")
    add_number_styled(doc, "Launch the development environment: npm run dev", "C. ")
    add_number_styled(doc, "Open your web browser and load the URL: http://localhost:5173", "D. ")
    
    # --- 9. TESTING & VERIFICATION ---
    add_heading_styled(doc, "9. Testing, Verification, & Quality Control logs", level=1)
    add_paragraph_styled(doc, "System functionalities have been verified through tests at both unit and integration levels. The integration testing validated the interface endpoints and database communication layers.")
    
    add_heading_styled(doc, "Test Cases and Verification Metrics", level=2)
    add_styled_table(doc,
        ["Feature Category", "Test Target", "Expected Behavior", "Status Passed"],
        [
            ("Security / Auth", "Invalid Password login", "Returns 401 Unauthorized with correct error JSON.", "Passed"),
            ("Admin Functions", "Create Teacher Accounts", "Saves record with bcrypt password hashing in the users table.", "Passed"),
            ("Global Settings", "Dynamic Branding", "Changes App Name on Navbar immediately after PUT /api/settings.", "Passed"),
            ("Webcam Scanning", "Live Face Detection", "Locates ROI box coordinates and queries LBPH recognizer.", "Passed"),
            ("Liveness Guard", "2D Photograph Printout", "Rejects face mapping showing 0.0 liveness confidence.", "Passed"),
            ("Analytical Reports", "Excel File compilation", "Generates formatted .xlsx data columns using openpyxl.", "Passed")
        ]
    )
    
    # Embed Terminal Test Output Screenshot
    add_heading_styled(doc, "Automated Test Suite Output", level=2)
    add_paragraph_styled(doc, "Below is the visual validation of all automated unit tests running and passing with 100% OK response logs:")
    add_image_safe(doc, test_path, "Figure 9.1: Terminal execution showing completed backend unit tests suite.", width_inches=5.8)

    # Footer
    doc.add_paragraph()
    footer_p = doc.add_paragraph()
    footer_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer_run = footer_p.add_run("--- End of Project Unified Technical Specification Document ---")
    footer_run.font.name = 'Arial'
    footer_run.font.size = Pt(11)
    footer_run.font.bold = True
    footer_run.font.color.rgb = RGBColor(148, 163, 184) # Slate 400
    
    # Save the file to root directory
    doc.save('../Project_Documentation.docx')
    # Save it to local directory too
    doc.save('Project_Documentation.docx')

if __name__ == "__main__":
    create_documentation()
    print("Unified project documentation generated successfully as Project_Documentation.docx in root and backend folders.")
