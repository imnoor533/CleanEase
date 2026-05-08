from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Booking, Service, User
from sqlalchemy import and_, or_

bp = Blueprint('bookings', __name__, url_prefix='/api/bookings')

@bp.route('/', methods=['POST'])
@jwt_required()
def create_booking():
    """Create a new booking"""
    try:
        current_user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['service_id', 'scheduled_date', 'scheduled_time', 'address', 'total_price']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Verify service exists
        service = Service.query.get(data['service_id'])
        if not service or not service.is_active:
            return jsonify({'error': 'Invalid service'}), 404
        
        # Parse date and time
        try:
            scheduled_date = datetime.strptime(data['scheduled_date'], '%Y-%m-%d').date()
            scheduled_time = datetime.strptime(data['scheduled_time'], '%H:%M').time()
        except ValueError:
            return jsonify({'error': 'Invalid date or time format'}), 400
        
        # Create booking
        booking = Booking(
            customer_id=current_user_id,
            service_id=data['service_id'],
            scheduled_date=scheduled_date,
            scheduled_time=scheduled_time,
            address=data['address'],
            home_size=data.get('home_size'),
            bedrooms=data.get('bedrooms'),
            bathrooms=data.get('bathrooms'),
            total_price=data['total_price'],
            frequency=data.get('frequency', 'one-time'),
            special_instructions=data.get('special_instructions'),
            status='pending'
        )
        
        db.session.add(booking)
        db.session.commit()
        
        return jsonify({
            'message': 'Booking created successfully',
            'booking': booking.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/', methods=['GET'])
@jwt_required()
def get_user_bookings():
    """Get all bookings for current user"""
    try:
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get query parameters
        status = request.args.get('status')
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        
        # Build query
        query = Booking.query.filter_by(customer_id=current_user_id)
        
        if status:
            query = query.filter_by(status=status)
        
        # Paginate
        bookings_pagination = query.order_by(Booking.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'bookings': [booking.to_dict() for booking in bookings_pagination.items],
            'total': bookings_pagination.total,
            'pages': bookings_pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:booking_id>', methods=['GET'])
@jwt_required()
def get_booking(booking_id):
    """Get a specific booking"""
    try:
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        # Check if user owns this booking or is admin
        if booking.customer_id != current_user_id and user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        return jsonify({
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:booking_id>', methods=['PUT'])
@jwt_required()
def update_booking(booking_id):
    """Update a booking"""
    try:
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        # Check if user owns this booking
        if booking.customer_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Only allow updates if booking is pending
        if booking.status not in ['pending', 'scheduled']:
            return jsonify({'error': 'Cannot update this booking'}), 400
        
        data = request.get_json()
        
        # Update allowed fields
        if 'scheduled_date' in data:
            booking.scheduled_date = datetime.strptime(data['scheduled_date'], '%Y-%m-%d').date()
        if 'scheduled_time' in data:
            booking.scheduled_time = datetime.strptime(data['scheduled_time'], '%H:%M').time()
        if 'address' in data:
            booking.address = data['address']
        if 'special_instructions' in data:
            booking.special_instructions = data['special_instructions']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Booking updated successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/<int:booking_id>/cancel', methods=['POST'])
@jwt_required()
def cancel_booking(booking_id):
    """Cancel a booking"""
    try:
        current_user_id = int(get_jwt_identity())
        
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        # Check if user owns this booking
        if booking.customer_id != current_user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Only allow cancellation if booking is not completed
        if booking.status == 'completed':
            return jsonify({'error': 'Cannot cancel completed booking'}), 400
        
        if booking.status == 'cancelled':
            return jsonify({'error': 'Booking already cancelled'}), 400
        
        booking.status = 'cancelled'
        db.session.commit()
        
        return jsonify({
            'message': 'Booking cancelled successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
