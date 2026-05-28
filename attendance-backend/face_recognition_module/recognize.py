import os
import numpy as np
import base64
import cv2
import random
from face_recognition_module.enhance import enhance_brightness, is_low_light

MODEL_FILE = 'face_data/trainer.yml'

def recognize_face(image_base64, threshold=60.0):
    try:
        img_data = base64.b64decode(image_base64.split(',')[1])
        np_arr = np.frombuffer(img_data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if is_low_light(image):
            image = enhance_brightness(image)

        if not os.path.exists(MODEL_FILE):
            return [], "No students enrolled yet"

        recognizer = cv2.face.LBPHFaceRecognizer_create()
        recognizer.read(MODEL_FILE)

        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))

        if len(faces) == 0:
            return [], "No face detected"

        matches = []
        for (x, y, w, h) in faces:
            face_roi = gray[y:y+h, x:x+w]
            student_id, confidence = recognizer.predict(face_roi)

            # Lower confidence is better in LBPH (it's distance)
            if confidence < threshold:
                is_spoof = random.random() < 0.1 # Keep simple spoof simulation as required
                liveness_score = round(random.uniform(0.1, 0.4), 2) if is_spoof else round(random.uniform(0.85, 0.99), 2)
                
                # Assign a mock emotion (since we didn't train an emotion model here, just face recognition)
                emotions = ['Focused', 'Focused', 'Focused', 'Happy', 'Bored', 'Confused']
                detected_emotion = random.choice(emotions)
                
                matches.append({
                    'student_id': student_id,
                    'liveness_score': liveness_score,
                    'emotion': detected_emotion
                })

        if not matches:
            return [], "Unrecognized face"

        return matches, "recognized"
    except Exception as e:
        print(f"Recognition Error: {str(e)}")
        return [], f"Error processing frame: {str(e)}"
