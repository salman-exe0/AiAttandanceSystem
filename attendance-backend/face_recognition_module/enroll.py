import os
import pickle
import numpy as np
import base64
import cv2

DATA_FILE = 'face_data/dataset.pkl'
MODEL_FILE = 'face_data/trainer.yml'

def enroll_student_face(student_id, image_base64):
    try:
        img_data = base64.b64decode(image_base64.split(',')[1])
        np_arr = np.frombuffer(img_data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

        if len(faces) == 0:
            return False, "No face detected in the image"

        x, y, w, h = faces[0]
        face_roi = gray[y:y+h, x:x+w]

        # Load existing dataset
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, 'rb') as f:
                data = pickle.load(f)
        else:
            data = {'student_ids': [], 'faces': []}

        data['student_ids'].append(int(student_id))
        data['faces'].append(face_roi)

        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, 'wb') as f:
            pickle.dump(data, f)

        # Train model
        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.train(data['faces'], np.array(data['student_ids']))
        recognizer.save(MODEL_FILE)

        return True, "Face enrolled successfully"
    except Exception as e:
        print(f"Enrollment Error: {str(e)}")
        return False, f"Failed to process face: {str(e)}"

