# CleanEase Backend - Quick Start Guide

Get your CleanEase backend API running in 5 minutes!

## 🚀 Super Quick Setup

### 1. Install Dependencies (1 minute)
```bash
cd cleanease-backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Setup Database (2 minutes)
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE cleanease_db;
EXIT;

# Configure environment
cp .env.example .env
nano .env  # Update DB credentials
```

### 3. Initialize & Run (2 minutes)
```bash
# Seed database
python init_db.py

# Start server
python run.py
```

**🎉 Done!** API running at http://localhost:5000

---

## 📝 First API Test

### Test Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@cleanease.com",
    "password": "admin123"
  }'
```

Save the `access_token` from response!

### Test Protected Endpoint
```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🎯 Next Steps

1. **Test with Postman**
   - Import `CleanEase_API.postman_collection.json`
   - Run the requests

2. **Integrate with Frontend**
   - Use `api-client.js` in your HTML files
   - Update API base URL

3. **Deploy to Production**
   - Read `DEPLOYMENT.md`
   - Follow security best practices

---

## 📚 Documentation Files

- `README.md` - Full documentation
- `TESTING.md` - Testing guide
- `DEPLOYMENT.md` - Production deployment
- `api-client.js` - Frontend integration
- `CleanEase_API.postman_collection.json` - Postman tests

---

## 🔑 Default Credentials

**Admin Account:**
- Email: `admin@cleanease.com`
- Password: `admin123`

⚠️ **Change this immediately in production!**

---

## 🆘 Common Issues

**MySQL Connection Error**
```bash
# Check MySQL is running
sudo systemctl status mysql

# Update .env file with correct credentials
```

**Port 5000 Already in Use**
```bash
# Kill existing process
lsof -i :5000
kill -9 <PID>
```

**Import Errors**
```bash
# Make sure virtual environment is activated
source venv/bin/activate
pip install -r requirements.txt
```

---

## 📱 API Endpoints Overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | User login |
| `/api/services/` | GET | Get all services |
| `/api/bookings/` | POST | Create booking |
| `/api/bookings/` | GET | Get user bookings |
| `/api/admin/dashboard/stats` | GET | Dashboard stats |

See `README.md` for complete API documentation.

---

## 🎨 Frontend Integration

Add to your HTML:
```html
<script src="api-client.js"></script>
<script>
  // Login example
  async function login() {
    try {
      const result = await api.login('user@example.com', 'password');
      console.log('Logged in:', result.user);
    } catch (error) {
      console.error('Login failed:', error);
    }
  }
</script>
```

---

## 🐳 Docker Quick Start

```bash
# Build and run with Docker Compose
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 💡 Pro Tips

1. **Enable Debug Mode**
   ```env
   FLASK_ENV=development
   DEBUG=True
   ```

2. **View Real-time Logs**
   ```bash
   tail -f logs/cleanease.log
   ```

3. **Reset Database**
   ```bash
   python init_db.py
   ```

---

## 📞 Need Help?

- Check `TESTING.md` for testing examples
- Check `README.md` for detailed docs
- Check error logs: `tail -f logs/cleanease.log`

---

**Ready to build something amazing! 🚀**
