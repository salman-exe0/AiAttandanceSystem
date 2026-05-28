from flask import Blueprint
from flask_jwt_extended import jwt_required
from controllers.dashboard_controller import get_stats, get_short_attendance, get_weekly, get_student_dashboard, get_copilot_response

dashboard_bp = Blueprint('dashboard', __name__)

dashboard_bp.route('/stats', methods=['GET'])(jwt_required()(get_stats))
dashboard_bp.route('/short-attendance', methods=['GET'])(jwt_required()(get_short_attendance))
dashboard_bp.route('/weekly', methods=['GET'])(jwt_required()(get_weekly))
dashboard_bp.route('/student', methods=['GET'])(jwt_required()(get_student_dashboard))
dashboard_bp.route('/copilot', methods=['POST'])(jwt_required()(get_copilot_response))
