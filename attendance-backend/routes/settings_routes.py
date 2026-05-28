from flask import Blueprint, request, jsonify
from models.models import GlobalSettings
from models.db import db
from flask_jwt_extended import jwt_required, get_jwt

settings_bp = Blueprint('settings', __name__)
settings_bp.strict_slashes = False

@settings_bp.route('', methods=['GET'])
def get_settings():
    settings = GlobalSettings.query.first()
    if not settings:
        return jsonify({"app_name": "AI Attendance", "tab_title": "AI Attendance", "app_logo_url": "", "app_favicon_url": "", "theme_primary_color": "cyan-400"}), 200
        
    return jsonify({
        "app_name": settings.app_name,
        "tab_title": settings.tab_title or settings.app_name,
        "app_logo_url": settings.app_logo_url,
        "app_favicon_url": settings.app_favicon_url,
        "theme_primary_color": settings.theme_primary_color
    }), 200

@settings_bp.route('', methods=['PUT'])
@jwt_required()
def update_settings():
    claims = get_jwt()
    if claims.get('role') != 'admin':
        return jsonify({"error": "Unauthorized"}), 403
        
    data = request.json
    settings = GlobalSettings.query.first()
    if not settings:
        settings = GlobalSettings()
        db.session.add(settings)
        
    if 'app_name' in data:
        settings.app_name = data['app_name']
    if 'tab_title' in data:
        settings.tab_title = data['tab_title']
    if 'app_logo_url' in data:
        settings.app_logo_url = data['app_logo_url']
    if 'app_favicon_url' in data:
        settings.app_favicon_url = data['app_favicon_url']
    if 'theme_primary_color' in data:
        settings.theme_primary_color = data['theme_primary_color']
        
    db.session.commit()
    
    return jsonify({
        "message": "Settings updated successfully",
        "settings": {
            "app_name": settings.app_name,
            "tab_title": settings.tab_title,
            "app_logo_url": settings.app_logo_url,
            "app_favicon_url": settings.app_favicon_url,
            "theme_primary_color": settings.theme_primary_color
        }
    }), 200
