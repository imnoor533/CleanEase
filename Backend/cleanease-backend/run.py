#!/usr/bin/env python3
"""
CleanEase Backend Application
Main entry point for the Flask application
"""

import os
from flask import abort, send_from_directory
from app import create_app, db
from app.models import User, Service, Booking, Review, ContactMessage, StaffMember

# Create application
app = create_app()
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'Frontend'))

@app.shell_context_processor
def make_shell_context():
    """Make database models available in Flask shell"""
    return {
        'db': db,
        'User': User,
        'Service': Service,
        'Booking': Booking,
        'Review': Review,
        'ContactMessage': ContactMessage,
        'StaffMember': StaffMember
    }

@app.route('/api')
def api_index():
    """API root endpoint"""
    return {
        'message': 'CleanEase API',
        'version': '1.0.0',
        'status': 'running'
    }

@app.route('/')
def index():
    """Serve the website home page."""
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/assets/<path:filename>')
def frontend_assets(filename):
    """Serve frontend CSS, JavaScript, and image assets."""
    return send_from_directory(os.path.join(FRONTEND_DIR, 'assets'), filename)

@app.route('/auth/<path:filename>')
def frontend_auth_pages(filename):
    """Serve frontend authentication pages."""
    return send_from_directory(os.path.join(FRONTEND_DIR, 'auth'), filename)

@app.route('/<path:filename>')
def frontend_pages(filename):
    """Serve top-level frontend HTML pages."""
    if not filename.endswith('.html'):
        abort(404)

    return send_from_directory(FRONTEND_DIR, filename)

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug
    )
