#!/usr/bin/env python3
"""
Database migration helper script
Manages database schema changes
"""

from app import create_app, db
from flask_migrate import Migrate, init, migrate, upgrade
import sys

def setup_migrations():
    """Initialize Flask-Migrate"""
    app = create_app()
    
    with app.app_context():
        try:
            # Initialize migrations directory if it doesn't exist
            init()
            print("✓ Migrations directory initialized")
        except:
            print("Migrations directory already exists")

def create_migration(message):
    """Create a new migration"""
    app = create_app()
    
    with app.app_context():
        try:
            migrate(message=message)
            print(f"✓ Migration created: {message}")
        except Exception as e:
            print(f"✗ Error creating migration: {e}")

def run_migrations():
    """Run pending migrations"""
    app = create_app()
    
    with app.app_context():
        try:
            upgrade()
            print("✓ Migrations applied successfully")
        except Exception as e:
            print(f"✗ Error running migrations: {e}")

def show_help():
    """Show help message"""
    print("""
Database Migration Commands:

  python migrate.py init            - Initialize migrations
  python migrate.py create <msg>    - Create new migration
  python migrate.py upgrade         - Apply migrations
  python migrate.py help            - Show this help

Examples:
  python migrate.py create "Add booking status field"
  python migrate.py upgrade
    """)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        show_help()
        sys.exit(1)
    
    command = sys.argv[1]
    
    if command == 'init':
        setup_migrations()
    elif command == 'create':
        if len(sys.argv) < 3:
            print("Error: Migration message required")
            print("Usage: python migrate.py create <message>")
            sys.exit(1)
        message = ' '.join(sys.argv[2:])
        create_migration(message)
    elif command == 'upgrade':
        run_migrations()
    elif command == 'help':
        show_help()
    else:
        print(f"Unknown command: {command}")
        show_help()
        sys.exit(1)
