from flask import request, jsonify
from flask_jwt_extended import get_jwt_identity
from models.models import Class, Subject, User
from models.db import db

def get_classes():
    user_id = int(get_jwt_identity())
    
    # Optional: fetch only classes taught by this teacher, or all classes if admin.
    # For now, we'll fetch classes owned by this teacher.
    classes = Class.query.filter_by(teacher_id=user_id).all()
    
    result = []
    for c in classes:
        result.append({
            'id': c.id,
            'name': c.name,
            'createdAt': c.created_at.strftime('%Y-%m-%d')
        })
        
    return jsonify(result), 200

def create_class():
    data = request.get_json()
    name = data.get('name')
    user_id = int(get_jwt_identity())
    
    if not name:
        return jsonify({'error': 'Class name is required'}), 400
        
    new_class = Class(name=name, teacher_id=user_id)
    db.session.add(new_class)
    db.session.commit()
    
    return jsonify({
        'message': 'Class created successfully', 
        'class': {'id': new_class.id, 'name': new_class.name}
    }), 201

def get_subjects(class_id):
    subjects = Subject.query.filter_by(class_id=class_id).all()
    result = []
    for s in subjects:
        result.append({
            'id': s.id,
            'name': s.name
        })
    return jsonify(result), 200

def create_subject(class_id):
    data = request.get_json()
    name = data.get('name')
    
    if not name:
        return jsonify({'error': 'Subject name is required'}), 400
        
    # Verify class exists
    cls = Class.query.get(class_id)
    if not cls:
        return jsonify({'error': 'Class not found'}), 404
        
    new_subject = Subject(name=name, class_id=class_id)
    db.session.add(new_subject)
    db.session.commit()
    
    return jsonify({
        'message': 'Subject added successfully',
        'subject': {'id': new_subject.id, 'name': new_subject.name}
    }), 201
