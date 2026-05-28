import openpyxl

file_path = "c:/Users/SUNNY/Desktop/AI-Based-Attandance-System/Attandance BSCS E1-MID2024-28.xlsx"

try:
    wb = openpyxl.load_workbook(file_path, data_only=True)
    sheet = wb.active
    print("Max Rows:", sheet.max_row, "Max Cols:", sheet.max_column)
    print("\nFirst 10 rows:")
    for i, row in enumerate(sheet.iter_rows(values_only=True)):
        print(row)
        if i > 8:
            break
except Exception as e:
    print(f"Error reading file: {e}")
