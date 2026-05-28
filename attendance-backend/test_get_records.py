import requests

url = "http://127.0.0.1:5000/api/attendance/records?classId=1&subject=Software%20Engineering&term=mid&date=2026-05-28&limit=1000"

response = requests.get(url)
print(response.json())
