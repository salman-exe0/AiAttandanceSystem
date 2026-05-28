from flask import Blueprint
from flask_jwt_extended import jwt_required
from controllers.attendance_controller import (
    recognize_student, save_manual_attendance,
    end_session, get_records, export_excel
)

attendance_bp = Blueprint('attendance', __name__)

attendance_bp.route('/recognize', methods=['POST'])(jwt_required()(recognize_student))
attendance_bp.route('/manual', methods=['POST'])(jwt_required()(save_manual_attendance))
attendance_bp.route('/end-session', methods=['POST'])(jwt_required()(end_session))
attendance_bp.route('/records', methods=['GET'])(jwt_required()(get_records))
attendance_bp.route('/export', methods=['GET'])(jwt_required()(export_excel))
