from flask import Blueprint
from flask_jwt_extended import jwt_required
from controllers.class_controller import get_classes, create_class, get_subjects, create_subject

class_bp = Blueprint('classes', __name__)

class_bp.route('', methods=['GET'], strict_slashes=False)(jwt_required()(get_classes))
class_bp.route('', methods=['POST'], strict_slashes=False)(jwt_required()(create_class))
class_bp.route('/<int:class_id>/subjects', methods=['GET'], strict_slashes=False)(jwt_required()(get_subjects))
class_bp.route('/<int:class_id>/subjects', methods=['POST'], strict_slashes=False)(jwt_required()(create_subject))
