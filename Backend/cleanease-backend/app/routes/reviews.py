from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Review, Booking

bp = Blueprint('reviews', __name__, url_prefix='/api/reviews')

@bp.route('/', methods=['GET'])
def get_reviews():
    """Get all approved reviews"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        featured_only = request.args.get('featured', False, type=bool)
        
        query = Review.query.filter_by(is_approved=True)
        
        if featured_only:
            query = query.filter_by(is_featured=True)
        
        reviews_pagination = query.order_by(Review.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'reviews': [review.to_dict() for review in reviews_pagination.items],
            'total': reviews_pagination.total,
            'pages': reviews_pagination.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/', methods=['POST'])
@jwt_required()
def create_review():
    """Create a review"""
    try:
        current_user_id = int(get_jwt_identity())
        data = request.get_json()
        
        if not data or not data.get('rating'):
            return jsonify({'error': 'Missing required fields'}), 400
        
        rating = data['rating']
        if rating < 1 or rating > 5:
            return jsonify({'error': 'Rating must be between 1 and 5'}), 400
        
        # Verify booking if provided
        booking_id = data.get('booking_id')
        if booking_id:
            booking = Booking.query.get(booking_id)
            if not booking or booking.customer_id != current_user_id:
                return jsonify({'error': 'Invalid booking'}), 404
        
        review = Review(
            customer_id=current_user_id,
            booking_id=booking_id,
            rating=rating,
            comment=data.get('comment', '')
        )
        
        db.session.add(review)
        db.session.commit()
        
        return jsonify({
            'message': 'Review submitted successfully',
            'review': review.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
