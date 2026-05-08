from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from app import db
from app.models import User, Booking, Service, Review, ContactMessage
from sqlalchemy import func, and_, or_

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def admin_required(fn):
    """Decorator to require admin role"""
    @jwt_required()
    def wrapper(*args, **kwargs):
        current_user_id = int(get_jwt_identity())
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        
        return fn(*args, **kwargs)
    
    wrapper.__name__ = fn.__name__
    return wrapper


@bp.route('/dashboard/stats', methods=['GET'])
@admin_required
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        # Total bookings
        total_bookings = Booking.query.count()
        
        # Active customers (users who have made bookings)
        active_customers = db.session.query(func.count(func.distinct(Booking.customer_id))).scalar()
        
        # Revenue (this month)
        current_month = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        monthly_revenue = db.session.query(func.sum(Booking.total_price)).filter(
            and_(
                Booking.created_at >= current_month,
                Booking.payment_status == 'paid'
            )
        ).scalar() or 0
        
        # Average rating
        avg_rating = db.session.query(func.avg(Review.rating)).scalar() or 0
        
        # Recent bookings
        recent_bookings = Booking.query.order_by(Booking.created_at.desc()).limit(5).all()
        
        # Booking status breakdown
        status_breakdown = db.session.query(
            Booking.status,
            func.count(Booking.id)
        ).group_by(Booking.status).all()
        
        return jsonify({
            'stats': {
                'total_bookings': total_bookings,
                'active_customers': active_customers,
                'monthly_revenue': float(monthly_revenue),
                'average_rating': float(avg_rating)
            },
            'recent_bookings': [booking.to_dict() for booking in recent_bookings],
            'status_breakdown': {status: count for status, count in status_breakdown}
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/bookings', methods=['GET'])
@admin_required
def get_all_bookings():
    """Get all bookings (admin view)"""
    try:
        # Get query parameters
        status = request.args.get('status')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        customer_id = request.args.get('customer_id', type=int)
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Build query
        query = Booking.query
        
        if status:
            query = query.filter_by(status=status)
        
        if customer_id:
            query = query.filter_by(customer_id=customer_id)
        
        if date_from:
            date_from_obj = datetime.strptime(date_from, '%Y-%m-%d')
            query = query.filter(Booking.scheduled_date >= date_from_obj)
        
        if date_to:
            date_to_obj = datetime.strptime(date_to, '%Y-%m-%d')
            query = query.filter(Booking.scheduled_date <= date_to_obj)
        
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


@bp.route('/bookings/<int:booking_id>', methods=['PUT'])
@admin_required
def update_booking_admin(booking_id):
    """Update booking (admin)"""
    try:
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        data = request.get_json()
        
        # Update allowed fields
        if 'status' in data:
            booking.status = data['status']
            
            if data['status'] == 'completed':
                booking.completed_at = datetime.utcnow()
        
        if 'payment_status' in data:
            booking.payment_status = data['payment_status']
        
        if 'assigned_staff_id' in data:
            booking.assigned_staff_id = data['assigned_staff_id']
        
        if 'scheduled_date' in data:
            booking.scheduled_date = datetime.strptime(data['scheduled_date'], '%Y-%m-%d').date()
        
        if 'scheduled_time' in data:
            booking.scheduled_time = datetime.strptime(data['scheduled_time'], '%H:%M').time()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Booking updated successfully',
            'booking': booking.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/bookings/<int:booking_id>', methods=['DELETE'])
@admin_required
def delete_booking(booking_id):
    """Delete booking (admin)"""
    try:
        booking = Booking.query.get(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        db.session.delete(booking)
        db.session.commit()
        
        return jsonify({
            'message': 'Booking deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/customers', methods=['GET'])
@admin_required
def get_all_customers():
    """Get all customers"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        customers_pagination = User.query.filter_by(role='customer').paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'customers': [user.to_dict() for user in customers_pagination.items],
            'total': customers_pagination.total,
            'pages': customers_pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/customers/<int:customer_id>', methods=['GET'])
@admin_required
def get_customer(customer_id):
    """Get customer details"""
    try:
        customer = User.query.get(customer_id)
        
        if not customer:
            return jsonify({'error': 'Customer not found'}), 404
        
        # Get customer's bookings
        bookings = Booking.query.filter_by(customer_id=customer_id).order_by(
            Booking.created_at.desc()
        ).limit(10).all()
        
        return jsonify({
            'customer': customer.to_dict(),
            'recent_bookings': [booking.to_dict() for booking in bookings]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/services', methods=['POST'])
@admin_required
def create_service():
    """Create a new service"""
    try:
        data = request.get_json()
        
        if not data or not data.get('name') or not data.get('base_price'):
            return jsonify({'error': 'Missing required fields'}), 400
        
        service = Service(
            name=data['name'],
            description=data.get('description'),
            base_price=data['base_price'],
            icon=data.get('icon'),
            duration_hours=data.get('duration_hours'),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(service)
        db.session.commit()
        
        return jsonify({
            'message': 'Service created successfully',
            'service': service.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/services/<int:service_id>', methods=['PUT'])
@admin_required
def update_service(service_id):
    """Update a service"""
    try:
        service = Service.query.get(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        data = request.get_json()
        
        if 'name' in data:
            service.name = data['name']
        if 'description' in data:
            service.description = data['description']
        if 'base_price' in data:
            service.base_price = data['base_price']
        if 'icon' in data:
            service.icon = data['icon']
        if 'duration_hours' in data:
            service.duration_hours = data['duration_hours']
        if 'is_active' in data:
            service.is_active = data['is_active']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Service updated successfully',
            'service': service.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/services/<int:service_id>', methods=['DELETE'])
@admin_required
def delete_service(service_id):
    """Delete a service"""
    try:
        service = Service.query.get(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        # Check if service has bookings
        if service.bookings.count() > 0:
            return jsonify({'error': 'Cannot delete service with existing bookings'}), 400
        
        db.session.delete(service)
        db.session.commit()
        
        return jsonify({
            'message': 'Service deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/messages', methods=['GET'])
@admin_required
def get_contact_messages():
    """Get all contact messages"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        status = request.args.get('status')
        
        query = ContactMessage.query
        
        if status:
            query = query.filter_by(status=status)
        
        messages_pagination = query.order_by(ContactMessage.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'messages': [msg.to_dict() for msg in messages_pagination.items],
            'total': messages_pagination.total,
            'pages': messages_pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/messages/<int:message_id>', methods=['PUT'])
@admin_required
def update_message_status(message_id):
    """Update message status"""
    try:
        message = ContactMessage.query.get(message_id)
        
        if not message:
            return jsonify({'error': 'Message not found'}), 404
        
        data = request.get_json()
        
        if 'status' in data:
            message.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Status updated successfully',
            'contact_message': message.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
