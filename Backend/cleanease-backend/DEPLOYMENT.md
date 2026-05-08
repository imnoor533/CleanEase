# Production Deployment Guide

Complete guide to deploying CleanEase backend to production.

## Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Database backup strategy planned
- [ ] SSL certificate obtained
- [ ] Domain name configured
- [ ] Environment variables secured
- [ ] Monitoring tools selected
- [ ] Error tracking configured

---

## Option 1: Deploy to AWS EC2

### 1. Launch EC2 Instance
```bash
# Choose Ubuntu 22.04 LTS
# Instance type: t2.medium or larger
# Security group: Allow ports 22, 80, 443, 5000
```

### 2. Connect and Setup
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install python3-pip python3-venv mysql-server nginx -y
```

### 3. Setup MySQL
```bash
sudo mysql_secure_installation

# Create database
sudo mysql
CREATE DATABASE cleanease_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cleanease_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON cleanease_db.* TO 'cleanease_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 4. Deploy Application
```bash
# Clone repository
git clone <your-repo-url>
cd cleanease-backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
pip install gunicorn

# Create .env file
nano .env
# Add production configuration
```

### 5. Initialize Database
```bash
python init_db.py
```

### 6. Setup Gunicorn Service
```bash
sudo nano /etc/systemd/system/cleanease.service
```

Add:
```ini
[Unit]
Description=CleanEase Flask Application
After=network.target

[Service]
User=ubuntu
Group=www-data
WorkingDirectory=/home/ubuntu/cleanease-backend
Environment="PATH=/home/ubuntu/cleanease-backend/venv/bin"
ExecStart=/home/ubuntu/cleanease-backend/venv/bin/gunicorn -w 4 -b 127.0.0.1:5000 app:app

[Install]
WantedBy=multi-user.target
```

Start service:
```bash
sudo systemctl start cleanease
sudo systemctl enable cleanease
sudo systemctl status cleanease
```

### 7. Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/cleanease
```

Add:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    client_max_body_size 16M;
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/cleanease /etc/nginx/sites-enabled
sudo nginx -t
sudo systemctl restart nginx
```

### 8. Setup SSL with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## Option 2: Deploy with Docker

### 1. Build and Run
```bash
# Build image
docker build -t cleanease-api .

# Run with docker-compose
docker-compose up -d
```

### 2. Check Status
```bash
docker-compose ps
docker-compose logs -f api
```

---

## Option 3: Deploy to Heroku

### 1. Create Procfile
```
web: gunicorn app:app
```

### 2. Deploy
```bash
heroku login
heroku create cleanease-api
heroku addons:create jawsdb:kitefin

# Set environment variables
heroku config:set SECRET_KEY=your-secret-key
heroku config:set JWT_SECRET_KEY=your-jwt-secret

git push heroku main
```

---

## Option 4: Deploy to DigitalOcean

### 1. Create Droplet
- Choose Ubuntu 22.04
- Select plan (at least 2GB RAM)
- Add SSH key

### 2. Follow Similar Steps to EC2
Same as AWS EC2 deployment steps

---

## Environment Variables for Production

Create `.env` file:

```env
FLASK_ENV=production
SECRET_KEY=generate-strong-random-key-here
DEBUG=False

DB_HOST=localhost
DB_PORT=3306
DB_USER=cleanease_user
DB_PASSWORD=strong-database-password
DB_NAME=cleanease_db

JWT_SECRET_KEY=generate-strong-jwt-secret-here
JWT_ACCESS_TOKEN_EXPIRES=3600

MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-specific-password

CORS_ORIGINS=https://your-frontend-domain.com
```

---

## Security Best Practices

### 1. Firewall Configuration
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Fail2Ban Setup
```bash
sudo apt install fail2ban -y
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Regular Updates
```bash
# Create update script
sudo nano /usr/local/bin/update-system.sh
```

```bash
#!/bin/bash
apt update
apt upgrade -y
apt autoremove -y
```

```bash
sudo chmod +x /usr/local/bin/update-system.sh
sudo crontab -e
# Add: 0 2 * * 0 /usr/local/bin/update-system.sh
```

---

## Database Backup

### Automated Backup Script
```bash
sudo nano /usr/local/bin/backup-db.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/ubuntu/backups"
mkdir -p $BACKUP_DIR

mysqldump -u cleanease_user -p'password' cleanease_db > \
  $BACKUP_DIR/cleanease_db_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
```

```bash
sudo chmod +x /usr/local/bin/backup-db.sh
sudo crontab -e
# Add: 0 3 * * * /usr/local/bin/backup-db.sh
```

---

## Monitoring

### 1. Setup Logging
```python
# Add to app.py
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    file_handler = RotatingFileHandler('logs/cleanease.log', 
                                      maxBytes=10240000, 
                                      backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
```

### 2. Monitor Service
```bash
# Check service status
sudo systemctl status cleanease

# View logs
sudo journalctl -u cleanease -f

# Check Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 3. Resource Monitoring
```bash
# Install htop
sudo apt install htop -y
htop

# Check disk usage
df -h

# Check memory
free -h
```

---

## Performance Optimization

### 1. Gunicorn Workers
```bash
# Formula: (2 x CPU cores) + 1
# For 2 cores: 5 workers
gunicorn -w 5 -b 127.0.0.1:5000 app:app
```

### 2. Database Connection Pooling
Already configured in SQLAlchemy

### 3. Nginx Caching
Add to nginx config:
```nginx
location /api/services/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_cache_valid 200 10m;
}
```

---

## SSL/HTTPS Configuration

### Nginx SSL Config
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    location / {
        proxy_pass http://127.0.0.1:5000;
        # ... other proxy settings
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## Troubleshooting

### Service Won't Start
```bash
sudo systemctl status cleanease
sudo journalctl -u cleanease -n 50
```

### Database Connection Issues
```bash
# Test connection
mysql -u cleanease_user -p cleanease_db

# Check MySQL status
sudo systemctl status mysql
```

### High Memory Usage
```bash
# Reduce Gunicorn workers
# Edit: /etc/systemd/system/cleanease.service
# Change -w 4 to -w 2
```

---

## Rollback Procedure

```bash
# Stop service
sudo systemctl stop cleanease

# Restore database
mysql -u cleanease_user -p cleanease_db < backup.sql

# Revert code
git checkout previous-commit

# Restart
sudo systemctl start cleanease
```

---

## Post-Deployment

1. ✓ Test all endpoints
2. ✓ Monitor logs for errors
3. ✓ Verify SSL certificate
4. ✓ Test with frontend
5. ✓ Setup monitoring alerts
6. ✓ Document any issues
7. ✓ Schedule regular backups

---

## Maintenance

### Weekly Tasks
- Check disk space
- Review error logs
- Test backups

### Monthly Tasks
- Update dependencies
- Security patches
- Performance review

### Quarterly Tasks
- Full system audit
- Disaster recovery drill
- Documentation update

---

## Support Contacts

- DevOps: devops@cleanease.com
- Database: dba@cleanease.com
- Security: security@cleanease.com

---

**Remember**: Always test deployments in staging environment first!
