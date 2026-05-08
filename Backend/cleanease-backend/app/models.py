from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

class User(db.Model):
    """User model for customers and admins"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    role = db.Column(db.String(20), default='customer')  # customer, admin, staff
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    bookings = db.relationship('Booking', backref='customer', lazy='dynamic', cascade='all, delete-orphan', foreign_keys='Booking.customer_id')
    reviews = db.relationship('Review', backref='customer', lazy='dynamic', cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Check password against hash"""
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self, include_sensitive=False):
        """Convert to dictionary"""
        data = {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'phone': self.phone,
            'address': self.address,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'booking_count': self.bookings.count()
        }
        return data
    
    def __repr__(self):
        return f'<User {self.email}>'


class Service(db.Model):
    """Service model for different cleaning services"""
    __tablename__ = 'services'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    base_price = db.Column(db.Numeric(10, 2), nullable=False)
    icon = db.Column(db.String(50))
    duration_hours = db.Column(db.Integer)  # Estimated duration
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    bookings = db.relationship('Booking', backref='service', lazy='dynamic', foreign_keys='Booking.service_id')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'base_price': float(self.base_price),
            'icon': self.icon,
            'duration_hours': self.duration_hours,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Service {self.name}>'


class Booking(db.Model):
    """Booking model for service appointments"""
    __tablename__ = 'bookings'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    service_id = db.Column(db.Integer, db.ForeignKey('services.id'), nullable=False)
    
    # Booking details
    scheduled_date = db.Column(db.Date, nullable=False)
    scheduled_time = db.Column(db.Time, nullable=False)
    address = db.Column(db.Text, nullable=False)
    home_size = db.Column(db.String(50))  # e.g., "1000-2000 sq ft"
    bedrooms = db.Column(db.Integer)
    bathrooms = db.Column(db.Integer)
    
    # Pricing
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    frequency = db.Column(db.String(20))  # one-time, weekly, bi-weekly, monthly
    
    # Status
    status = db.Column(db.String(20), default='pending')  # pending, confirmed, completed, cancelled, scheduled
    payment_status = db.Column(db.String(20), default='unpaid')  # unpaid, paid, refunded
    
    # Additional info
    special_instructions = db.Column(db.Text)
    assigned_staff_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    
    # Relationship
    assigned_staff = db.relationship('User', foreign_keys=[assigned_staff_id], backref='assigned_bookings')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'customer': {
                'id': self.customer.id,
                'name': self.customer.name,
                'email': self.customer.email,
                'phone': self.customer.phone
            } if self.customer else None,
            'service': self.service.to_dict() if self.service else None,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'scheduled_time': self.scheduled_time.isoformat() if self.scheduled_time else None,
            'address': self.address,
            'home_size': self.home_size,
            'bedrooms': self.bedrooms,
            'bathrooms': self.bathrooms,
            'total_price': float(self.total_price),
            'frequency': self.frequency,
            'status': self.status,
            'payment_status': self.payment_status,
            'special_instructions': self.special_instructions,
            'assigned_staff': {
                'id': self.assigned_staff.id,
                'name': self.assigned_staff.name
            } if self.assigned_staff else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }
    
    def __repr__(self):
        return f'<Booking {self.id} - {self.status}>'


class Review(db.Model):
    """Review model for customer feedback"""
    __tablename__ = 'reviews'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    booking_id = db.Column(db.Integer, db.ForeignKey('bookings.id'))
    
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    comment = db.Column(db.Text)
    is_featured = db.Column(db.Boolean, default=False)
    is_approved = db.Column(db.Boolean, default=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship
    booking = db.relationship('Booking', backref='reviews')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'customer_name': self.customer.name if self.customer else 'Anonymous',
            'rating': self.rating,
            'comment': self.comment,
            'is_featured': self.is_featured,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Review {self.id} - {self.rating} stars>'


class ContactMessage(db.Model):
    """Contact form submissions"""
    __tablename__ = 'contact_messages'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default='new')  # new, read, replied
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'subject': self.subject,
            'message': self.message,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<ContactMessage {self.id} from {self.name}>'


class StaffMember(db.Model):
    """Staff/Team member profiles"""
    __tablename__ = 'staff_members'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100))  # e.g., "Lead Cleaning Specialist"
    bio = db.Column(db.Text)
    specialties = db.Column(db.String(255))  # Comma-separated
    photo_url = db.Column(db.String(255))
    is_active = db.Column(db.Boolean, default=True)
    years_experience = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship
    user = db.relationship('User', backref='staff_profile')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'role': self.role,
            'bio': self.bio,
            'specialties': self.specialties.split(',') if self.specialties else [],
            'photo_url': self.photo_url,
            'is_active': self.is_active,
            'years_experience': self.years_experience
        }
    
    def __repr__(self):
        return f'<StaffMember {self.name}>'
