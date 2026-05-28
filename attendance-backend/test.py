import urllib.request, json, urllib.error

# Login
req = urllib.request.Request('http://localhost:5000/api/auth/login', data=json.dumps({'email':'teacher@example.com', 'password':'password123', 'role':'teacher'}).encode('utf-8'), headers={'Content-Type': 'application/json'})
res = urllib.request.urlopen(req)
token = json.loads(res.read())['token']

# Register
req2 = urllib.request.Request('http://localhost:5000/api/students/register', data=json.dumps({'name':'Test', 'rollNo':'T-01', 'email':'t@e.com', 'password':'pwd', 'classId':'1', 'faceImage':'data:image/jpeg;base64,123'}).encode('utf-8'), headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token})

try:
    res2 = urllib.request.urlopen(req2)
    print('Success:', res2.read())
except urllib.error.HTTPError as e:
    print('ERROR_BODY:', e.read().decode())
