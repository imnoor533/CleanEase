import re
from email_validator import validate_email as email_validate, EmailNotValidError

def validate_email(email):
    """Validate email format"""
    try:
        email_validate(email)
        return True
    except EmailNotValidError:
        return False

def validate_password(password):
    """Validate password strength"""
    if len(password) < 8:
        return False
    return True

def validate_phone(phone):
    """Validate phone number format"""
    if not phone:
        return True
    
    # Basic phone validation - adjust pattern based on requirements
    pattern = r'^\+?[\d\s\-\(\)]+$'
    return bool(re.match(pattern, phone))
