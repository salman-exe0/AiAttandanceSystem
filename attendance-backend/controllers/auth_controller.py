from flask import request, jsonify
from flask_jwt_extended import create_access_token
from models.models import User
import bcrypt

def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role') # 'teacher' or 'student'

    user = User.query.filter_by(email=email, role=role).first()

    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Check password
    if not bcrypt.checkpw(password.encode(), user.password.encode()):
        return jsonify({'error': 'Wrong password'}), 401

    # Create JWT token
    token = create_access_token(
        identity=str(user.id),
        additional_claims={
            'name': user.name,
            'role': user.role
        }
    )

    return jsonify({
        'token': token,
        'user': {'id': user.id, 'name': user.name, 'role': user.role}
    }), 200
