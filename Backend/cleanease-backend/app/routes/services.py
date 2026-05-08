from flask import Blueprint, request, jsonify
from app import db
from app.models import Service

bp = Blueprint('services', __name__, url_prefix='/api/services')

@bp.route('/', methods=['GET'])
def get_services():
    """Get all active services"""
    try:
        services = Service.query.filter_by(is_active=True).all()
        
        return jsonify({
            'services': [service.to_dict() for service in services]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:service_id>', methods=['GET'])
def get_service(service_id):
    """Get a specific service"""
    try:
        service = Service.query.get(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        return jsonify({
            'service': service.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
