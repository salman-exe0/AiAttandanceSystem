from flask import Blueprint, request, jsonify
from models.models import User
from models.db import db
from flask_jwt_extended import jwt_required, get_jwt
import bcrypt

admin_bp = Blueprint('admin', __name__)

def is_admin():
    claims = get_jwt()
    return claims.get('role') == 'admin'

@admin_bp.route('/teachers', methods=['GET'])
@jwt_required()
def get_teachers():
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 403
        
    teachers = User.query.filter_by(role='teacher').all()
    result = []
    for t in teachers:
        result.append({
            "id": t.id,
            "name": t.name,
            "email": t.email,
            "created_at": t.created_at.isoformat()
        })
    return jsonify(result), 200

@admin_bp.route('/teachers', methods=['POST'])
@jwt_required()
def add_teacher():
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 403
        
    data = request.json
    if not data or not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({"error": "Missing required fields"}), 400
        
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"error": "Email already exists"}), 409
        
    hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    teacher = User(
        name=data['name'],
        email=data['email'],
        password=hashed,
        role='teacher'
    )
    db.session.add(teacher)
    db.session.commit()
    
    return jsonify({
        "message": "Teacher created successfully",
        "teacher": {
            "id": teacher.id,
            "name": teacher.name,
            "email": teacher.email
        }
    }), 201

@admin_bp.route('/teachers/<int:teacher_id>', methods=['DELETE'])
@jwt_required()
def delete_teacher(teacher_id):
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 403
        
    teacher = User.query.filter_by(id=teacher_id, role='teacher').first()
    if not teacher:
        return jsonify({"error": "Teacher not found"}), 404
        
    db.session.delete(teacher)
    db.session.commit()
    
    return jsonify({"message": "Teacher deleted successfully"}), 200
