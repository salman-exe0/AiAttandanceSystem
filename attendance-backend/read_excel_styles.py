import openpyxl

def find_text_in_sheet(file_path):
    print(f"=== Searching in {file_path} ===")
    wb = openpyxl.load_workbook(file_path, data_only=True)
    sheet = wb.active

    for row in sheet.iter_rows():
        for cell in row:
            if cell.value and isinstance(cell.value, str):
                val = cell.value.lower()
                if 'course' in val or 'subject' in val or 'sign' in val or 'teacher' in val:
                    print(f"Found '{cell.value}' at {cell.coordinate}")
                    
find_text_in_sheet("c:/Users/SUNNY/Desktop/AI-Based-Attandance-System/Attandance BSCS E1-MID2024-28.xlsx")
