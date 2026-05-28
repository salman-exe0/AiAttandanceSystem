from flask import Blueprint
from flask_jwt_extended import jwt_required
from controllers.student_controller import register_student, get_students, delete_student, bulk_register

student_bp = Blueprint('students', __name__)

student_bp.route('/register', methods=['POST'], strict_slashes=False)(jwt_required()(register_student))
student_bp.route('/bulk-register', methods=['POST'], strict_slashes=False)(jwt_required()(bulk_register))
student_bp.route('', methods=['GET'], strict_slashes=False)(jwt_required()(get_students))
student_bp.route('/<int:student_id>', methods=['DELETE'], strict_slashes=False)(jwt_required()(delete_student))
