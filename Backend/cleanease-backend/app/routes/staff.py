from flask import Blueprint, request, jsonify
from app import db
from app.models import StaffMember

bp = Blueprint('staff', __name__, url_prefix='/api/staff')

@bp.route('/', methods=['GET'])
def get_staff():
    """Get all active staff members"""
    try:
        staff_members = StaffMember.query.filter_by(is_active=True).all()
        
        return jsonify({
            'staff': [member.to_dict() for member in staff_members]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:staff_id>', methods=['GET'])
def get_staff_member(staff_id):
    """Get a specific staff member"""
    try:
        staff = StaffMember.query.get(staff_id)
        
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        return jsonify({
            'staff': staff.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
