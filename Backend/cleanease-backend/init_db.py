#!/usr/bin/env python3
"""
Database initialization script
Creates tables and seeds initial data
"""

from app import create_app, db
from app.models import User, Service, StaffMember
from datetime import datetime

def init_database():
    """Initialize database with tables and seed data"""
    app = create_app()
    
    with app.app_context():
        print("Creating database tables...")
        db.create_all()
        
        # Check if admin user exists
        admin = User.query.filter_by(email='admin@cleanease.com').first()
        
        if not admin:
            print("Creating admin user...")
            admin = User(
                email='admin@cleanease.com',
                name='Admin User',
                phone='(555) 123-4567',
                role='admin',
                is_active=True
            )
            admin.set_password('admin123')  # Change this in production!
            db.session.add(admin)

        # Check if default cleaner login exists
        cleaner = User.query.filter_by(email='cleaner@cleanease.com').first()

        if not cleaner:
            print("Creating cleaner user...")
            cleaner = User(
                email='cleaner@cleanease.com',
                name='Sara Khan',
                phone='(555) 987-6543',
                role='staff',
                is_active=True
            )
            cleaner.set_password('cleaner123')  # Change this in production!
            db.session.add(cleaner)
        
        # Check if services exist
        if Service.query.count() == 0:
            print("Adding services...")
            services = [
                Service(
                    name='Regular House Cleaning',
                    description='Weekly or bi-weekly maintenance cleaning',
                    base_price=10000,
                    icon='🏠',
                    duration_hours=3,
                    is_active=True
                ),
                Service(
                    name='Deep Cleaning',
                    description='Intensive top-to-bottom cleaning',
                    base_price=15000,
                    icon='✨',
                    duration_hours=5,
                    is_active=True
                ),
                Service(
                    name='Move In/Out Cleaning',
                    description='Complete moving transition cleaning',
                    base_price=12000,
                    icon='📦',
                    duration_hours=4,
                    is_active=True
                ),
                Service(
                    name='Window Cleaning',
                    description='Crystal-clear windows inside & out',
                    base_price=1000,
                    icon='🪟',
                    duration_hours=2,
                    is_active=True
                ),
                Service(
                    name='Post-Construction Cleaning',
                    description='Renovation and construction cleanup',
                    base_price=20000,
                    icon='🧼',
                    duration_hours=6,
                    is_active=True
                ),
                Service(
                    name='Office Cleaning',
                    description='Green cleaning with safe products',
                    base_price=25000,
                    icon='🌿',
                    duration_hours=4,
                    is_active=True
                )
            ]
            
            for service in services:
                db.session.add(service)
        
        # Check if staff members exist
        if StaffMember.query.count() == 0:
            print("Adding staff members...")
            staff_members = [
                StaffMember(
                    user=cleaner,
                    name='Sara Khan',
                    role='Lead Cleaning Specialist',
                    bio='Sara has been with CleanEase for 8 years and leads our deep cleaning team.',
                    specialties='Deep Cleaning,Post-Construction',
                    is_active=True,
                    years_experience=8
                ),
                StaffMember(
                    name='Muhammad Adil',
                    role='Senior Cleaning Professional',
                    bio='With 6 years of experience, Adil excels at regular maintenance cleaning.',
                    specialties='Regular Cleaning,Move In/Out',
                    is_active=True,
                    years_experience=6
                ),
                StaffMember(
                    name='Sana Gul',
                    role='Eco-Cleaning Specialist',
                    bio='Sana is our green cleaning expert, using only eco-friendly products.',
                    specialties='Eco-Friendly,Deep Cleaning',
                    is_active=True,
                    years_experience=5
                )
            ]
            
            for staff in staff_members:
                db.session.add(staff)
        
        db.session.commit()
        print("Database initialized successfully!")
        print("\nDefault admin credentials:")
        print("Email: admin@cleanease.com")
        print("Password: admin123")
        print("\nDefault cleaner credentials:")
        print("Email: cleaner@cleanease.com")
        print("Password: cleaner123")
        print("\nIMPORTANT: Change the admin password immediately!")

if __name__ == '__main__':
    init_database()
