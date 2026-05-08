# Testing Guide for CleanEase Backend

This guide will help you test the backend API thoroughly.

## Prerequisites

1. **Install Requirements**
```bash
pip install -r requirements.txt
```

2. **Setup Database**
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE cleanease_db;
exit

# Initialize database with seed data
python init_db.py
```

3. **Start the Server**
```bash
python run.py
```

Server should be running at `http://localhost:5000`

---

## Testing with cURL

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "(555) 123-4567"
  }'
```

### 3. User Login (Save the token!)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Copy the `access_token` from the response for the next requests.

### 4. Get Services
```bash
curl http://localhost:5000/api/services/
```

### 5. Create Booking (Replace TOKEN)
```bash
curl -X POST http://localhost:5000/api/bookings/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "service_id": 1,
    "scheduled_date": "2024-03-25",
    "scheduled_time": "10:00",
    "address": "123 Test Street, City",
    "home_size": "1000-2000 sq ft",
    "bedrooms": 3,
    "bathrooms": 2,
    "total_price": 15000,
    "frequency": "one-time"
  }'
```

### 6. Get My Bookings
```bash
curl http://localhost:5000/api/bookings/ \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@cleanease.com",
    "password": "admin123"
  }'
```

### 8. Get Dashboard Stats (Admin)
```bash
curl http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

---

## Testing with Postman

1. **Import Collection**
   - Open Postman
   - Click Import
   - Select `CleanEase_API.postman_collection.json`

2. **Set Variables**
   - Click on the collection
   - Go to Variables tab
   - Set `baseUrl` to `http://localhost:5000/api`

3. **Test Flow**
   - Run "Login" request (token will be saved automatically)
   - Run other requests that require authentication

---

## Testing with Python

Create a file `test_api.py`:

```python
import requests

BASE_URL = "http://localhost:5000/api"

# 1. Register User
def test_register():
    response = requests.post(f"{BASE_URL}/auth/register", json={
        "email": "python_test@example.com",
        "password": "password123",
        "name": "Python Test User"
    })
    print(f"Register: {response.status_code}")
    return response.json()

# 2. Login
def test_login(email, password):
    response = requests.post(f"{BASE_URL}/auth/login", json={
        "email": email,
        "password": password
    })
    print(f"Login: {response.status_code}")
    return response.json()

# 3. Get Services
def test_get_services():
    response = requests.get(f"{BASE_URL}/services/")
    print(f"Get Services: {response.status_code}")
    return response.json()

# 4. Create Booking
def test_create_booking(token):
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.post(
        f"{BASE_URL}/bookings/",
        headers=headers,
        json={
            "service_id": 1,
            "scheduled_date": "2024-03-25",
            "scheduled_time": "10:00",
            "address": "123 Python Test St",
            "total_price": 15000,
            "frequency": "one-time"
        }
    )
    print(f"Create Booking: {response.status_code}")
    return response.json()

# Run tests
if __name__ == "__main__":
    # Register
    register_result = test_register()
    
    # Login
    login_result = test_login("python_test@example.com", "password123")
    token = login_result.get("access_token")
    
    # Get Services
    services = test_get_services()
    print(f"Found {len(services.get('services', []))} services")
    
    # Create Booking
    if token:
        booking = test_create_booking(token)
        print(f"Booking created: {booking}")
```

Run it:
```bash
python test_api.py
```

---

## Testing Scenarios

### Scenario 1: Complete User Journey
1. ✓ Register new user
2. ✓ Login
3. ✓ Browse services
4. ✓ Create booking
5. ✓ View bookings
6. ✓ Update booking
7. ✓ Submit review
8. ✓ Cancel booking

### Scenario 2: Admin Workflow
1. ✓ Admin login
2. ✓ View dashboard stats
3. ✓ View all bookings
4. ✓ Update booking status
5. ✓ Assign staff to booking
6. ✓ View customers
7. ✓ Manage services
8. ✓ View contact messages

### Scenario 3: Error Handling
1. ✓ Register with existing email (409 Conflict)
2. ✓ Login with wrong password (401 Unauthorized)
3. ✓ Access protected route without token (401)
4. ✓ Create booking with invalid date (400 Bad Request)
5. ✓ Admin action as regular user (403 Forbidden)

---

## Database Verification

Check data directly in MySQL:

```bash
mysql -u root -p cleanease_db

# View users
SELECT * FROM users;

# View bookings
SELECT * FROM bookings;

# View services
SELECT * FROM services;

# Count bookings by status
SELECT status, COUNT(*) FROM bookings GROUP BY status;
```

---

## Expected Responses

### Successful Registration
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    "role": "customer"
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Successful Login
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User"
  },
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Services List
```json
{
  "services": [
    {
      "id": 1,
      "name": "Regular House Cleaning",
      "base_price": 10000,
      "icon": "🏠"
    }
  ]
}
```

---

## Troubleshooting

### Database Connection Error
```bash
# Check MySQL is running
sudo systemctl status mysql

# Check credentials in .env file
cat .env
```

### Import Error
```bash
# Make sure you're in the right directory
cd cleanease-backend

# Activate virtual environment
source venv/bin/activate
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

---

## Performance Testing

### Using Apache Bench
```bash
# Test login endpoint
ab -n 100 -c 10 -p login.json -T application/json \
   http://localhost:5000/api/auth/login
```

### Using wrk
```bash
# Test services endpoint
wrk -t12 -c400 -d30s http://localhost:5000/api/services/
```

---

## Security Testing

1. **Test JWT Expiration**
   - Wait for token to expire (default: 1 hour)
   - Try to access protected route
   - Should return 401

2. **Test SQL Injection**
   - Try injecting SQL in email field
   - Should be sanitized by SQLAlchemy

3. **Test XSS**
   - Try injecting scripts in form fields
   - Should be escaped properly

---

## Next Steps

After successful testing:

1. ✓ Change admin password
2. ✓ Update SECRET_KEY and JWT_SECRET_KEY
3. ✓ Configure email settings
4. ✓ Set up HTTPS/SSL
5. ✓ Deploy to production server
6. ✓ Set up monitoring and logging
7. ✓ Configure backup strategy

---

## Need Help?

- Check logs: `tail -f app.log`
- Enable debug mode: Set `FLASK_ENV=development` in `.env`
- Check database: `python init_db.py` to reset

Good luck testing! 🚀
