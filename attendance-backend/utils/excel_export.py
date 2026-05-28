import openpyxl
from openpyxl.styles import Font, Alignment, Border, Side
import io

def generate_excel(records, unique_dates, class_name, subject_name, teacher_name, term):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"{term.title()} Term Attendance"

    # Default alignments and styles
    center_aligned = Alignment(horizontal='center', vertical='center')
    wrap_aligned = Alignment(horizontal='center', vertical='center', wrap_text=True)
    left_aligned = Alignment(horizontal='left', vertical='center')
    
    # Fonts
    title_font = Font(name='Times New Roman', size=26, bold=True)
    header_font = Font(name='Times New Roman', size=18, bold=True)
    data_bold_font = Font(name='Times New Roman', size=18, bold=True)
    data_font = Font(name='Times New Roman', size=18, bold=False)
    
    # Borders
    border = Border(
        left=Side(style='thin'), right=Side(style='thin'),
        top=Side(style='thin'), bottom=Side(style='thin')
    )

    # Calculate max columns (Original file uses up to AA, which is 27 columns -> 24 lectures)
    num_lecs = max(len(unique_dates), 24)
    max_col_letter = openpyxl.utils.get_column_letter(3 + num_lecs)

    # 1. UNIVERSITY OF SAHIWAL
    ws.merge_cells(f'A1:{max_col_letter}1')
    ws['A1'] = "UNIVERSITY OF SAHIWAL"
    ws['A1'].font = title_font
    ws['A1'].alignment = center_aligned

    # 2. DEPARTMENT OF COMPUTER SCIENCE
    ws.merge_cells(f'A2:{max_col_letter}2')
    ws['A2'] = "DEPARTMENT OF COMPUTER SCIENCE"
    ws['A2'].font = title_font
    ws['A2'].alignment = center_aligned

    # 3. Attendance Sheet (Mid-Term)
    ws.merge_cells(f'A3:{max_col_letter}3')
    ws['A3'] = f"Attendance Sheet ({term.title()}-Term) "
    ws['A3'].font = title_font
    ws['A3'].alignment = center_aligned

    # 4. Programme (Class Name)
    ws.merge_cells(f'A4:{max_col_letter}4')
    ws['A4'] = class_name
    ws['A4'].font = title_font
    ws['A4'].alignment = center_aligned

    # 5. Teacher Name & Course Name
    ws['B5'] = f"Teacher Name: {teacher_name}"
    ws['B5'].font = title_font
    ws['B5'].alignment = left_aligned
    
    ws['Q5'] = f"Course Name: {subject_name}"
    ws['Q5'].font = title_font
    ws['Q5'].alignment = left_aligned

    # 6. Dates Row
    ws.merge_cells('B6:C6')
    ws['B6'] = "Date"
    ws['B6'].font = title_font
    ws['B6'].alignment = center_aligned
    
    for i, date_obj in enumerate(unique_dates):
        col_idx = 4 + i
        cell = ws.cell(row=6, column=col_idx, value=date_obj.strftime("%d-%b"))
        cell.font = data_font # normal text, not styled
        cell.alignment = center_aligned

    # 7. Headers Row: Sr. no | Roll No. | Name | Lec-1 | Lec-2 ...
    c_sr = ws.cell(row=7, column=1, value="Sr. no")
    c_sr.font = header_font
    c_sr.alignment = center_aligned
    c_sr.border = border

    c_roll = ws.cell(row=7, column=2, value="Roll No.")
    c_roll.font = header_font
    c_roll.alignment = wrap_aligned
    c_roll.border = border

    c_name = ws.cell(row=7, column=3, value="Name")
    c_name.font = header_font
    c_name.alignment = wrap_aligned
    c_name.border = border

    # Fill Lec columns
    for i in range(num_lecs):
        col_idx = 4 + i
        cell = ws.cell(row=7, column=col_idx, value=f"Lec-{i+1}")
        cell.font = header_font
        cell.alignment = center_aligned
        cell.border = border

    # 8. Data Rows
    start_row = 8
    current_row = start_row
    for idx, student in enumerate(records):
        current_row = start_row + idx
        
        # Sr. no
        c1 = ws.cell(row=current_row, column=1, value=idx + 1)
        c1.font = data_font
        c1.border = border
        c1.alignment = center_aligned
        
        # Roll No
        c2 = ws.cell(row=current_row, column=2, value=student['roll_no'])
        c2.font = data_bold_font
        c2.border = border
        c2.alignment = center_aligned
        
        # Name
        c3 = ws.cell(row=current_row, column=3, value=student['student_name'])
        c3.font = data_bold_font
        c3.border = border
        c3.alignment = left_aligned
        
        # Attendance Columns
        for j in range(num_lecs):
            col_idx = 4 + j
            cell = ws.cell(row=current_row, column=col_idx)
            cell.border = border
            cell.alignment = center_aligned
            
            if j < len(unique_dates):
                date_obj = unique_dates[j]
                status = student['attendance'].get(date_obj)
                if status:
                    if status.lower() == 'present':
                        cell.value = "P"
                        cell.font = Font(name='Times New Roman', size=18, color="00B050", bold=True)
                    elif status.lower() == 'absent':
                        cell.value = "A"
                        cell.font = Font(name='Times New Roman', size=18, color="FF0000", bold=True)
            else:
                cell.value = ""

    # 9. Teacher's Signature at the bottom
    sig_row = current_row + 4
    ws.cell(row=sig_row, column=15, value="Teacher's Signature:______________")
    ws.cell(row=sig_row, column=15).font = title_font
    ws.cell(row=sig_row, column=15).alignment = left_aligned

    # Row Heights
    ws.row_dimensions[1].height = 51.75
    ws.row_dimensions[2].height = 33.75
    ws.row_dimensions[3].height = 42.0
    ws.row_dimensions[4].height = 37.5
    ws.row_dimensions[5].height = 33.75
    ws.row_dimensions[6].height = 45.0
    ws.row_dimensions[7].height = 45.0
    
    for row_idx in range(8, current_row + 1):
        ws.row_dimensions[row_idx].height = 50.1

    # Column Widths
    ws.column_dimensions['A'].width = 9.71
    ws.column_dimensions['B'].width = 26.28
    ws.column_dimensions['C'].width = 57.14
    for i in range(num_lecs):
        ws.column_dimensions[openpyxl.utils.get_column_letter(4 + i)].width = 11.71

    # Return as in-memory buffer
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer
