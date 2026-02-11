# SentinelAI Deployment Guide

Complete guide for deploying SentinelAI in development and production environments.

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Development Setup](#development-setup)
3. [Production Deployment](#production-deployment)
4. [Docker Deployment](#docker-deployment)
5. [Cloud Deployment](#cloud-deployment)
6. [Configuration](#configuration)
7. [Monitoring & Logging](#monitoring--logging)

---

## Quick Start

### Option 1: Frontend Only (Claude Artifact)

The React component (`sentinel-ai.jsx`) can be viewed directly in Claude as an artifact. No setup required.

### Option 2: Standalone React App

```bash
# 1. Create React app
npx create-react-app sentinel-ai-app
cd sentinel-ai-app

# 2. Install dependencies
npm install lucide-react

# 3. Replace src/App.js with sentinel-ai.jsx content

# 4. Run
npm start
```

Access at `http://localhost:3000`

### Option 3: Full Stack (Frontend + Backend)

```bash
# Terminal 1: Backend
cd backend
pip install -r requirements.txt
python backend_api.py

# Terminal 2: Frontend
cd frontend
npm install
npm start
```

Backend: `http://localhost:8000`  
Frontend: `http://localhost:3000`

---

## Development Setup

### Prerequisites

**Frontend:**
- Node.js 16+ and npm
- Modern web browser

**Backend:**
- Python 3.9+
- pip

### Frontend Setup

```bash
# Clone or create project
mkdir sentinel-ai-frontend
cd sentinel-ai-frontend

# Initialize React app
npx create-react-app .

# Install dependencies
npm install lucide-react

# Copy sentinel-ai.jsx to src/App.jsx

# Start development server
npm start
```

**Environment Variables (.env):**
```env
REACT_APP_API_URL=http://localhost:8000
```

### Backend Setup

```bash
# Create project directory
mkdir sentinel-ai-backend
cd sentinel-ai-backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run server
python backend_api.py
```

**Access API Documentation:**
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## Production Deployment

### Frontend (React)

#### Build Optimization

```bash
# Create production build
npm run build

# Output in /build directory
```

#### Deployment Options

**1. Static Hosting (Netlify)**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=build
```

**2. Vercel**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

**3. AWS S3 + CloudFront**

```bash
# Build
npm run build

# Upload to S3
aws s3 sync build/ s3://sentinel-ai-bucket --delete

# Invalidate CloudFront
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

**4. Nginx**

```nginx
# /etc/nginx/sites-available/sentinel-ai

server {
    listen 80;
    server_name sentinel-ai.example.com;
    
    root /var/www/sentinel-ai/build;
    index index.html;
    
    location / {
        try_files $uri /index.html;
    }
    
    # Enable gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/sentinel-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Backend (FastAPI)

#### Production Server (Gunicorn)

```bash
# Install Gunicorn
pip install gunicorn

# Run with multiple workers
gunicorn backend_api:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 \
  --timeout 120 \
  --access-logfile - \
  --error-logfile -
```

#### Systemd Service

```ini
# /etc/systemd/system/sentinel-ai.service

[Unit]
Description=SentinelAI Backend API
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/opt/sentinel-ai
Environment="PATH=/opt/sentinel-ai/venv/bin"
ExecStart=/opt/sentinel-ai/venv/bin/gunicorn backend_api:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start service
sudo systemctl daemon-reload
sudo systemctl enable sentinel-ai
sudo systemctl start sentinel-ai
sudo systemctl status sentinel-ai
```

#### Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/sentinel-ai-api

upstream sentinel_api {
    server 127.0.0.1:8000;
}

server {
    listen 80;
    server_name api.sentinel-ai.example.com;
    
    location / {
        proxy_pass http://sentinel_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### SSL/TLS (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.sentinel-ai.example.com

# Auto-renewal (already configured by certbot)
```

---

## Docker Deployment

### Frontend Dockerfile

```dockerfile
# frontend/Dockerfile

FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Backend Dockerfile

```dockerfile
# backend/Dockerfile

FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY backend_api.py .

# Expose port
EXPOSE 8000

# Run with Gunicorn
CMD ["gunicorn", "backend_api:app", \
     "--workers", "4", \
     "--worker-class", "uvicorn.workers.UvicornWorker", \
     "--bind", "0.0.0.0:8000"]
```

### Docker Compose

```yaml
# docker-compose.yml

version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - ENVIRONMENT=production
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  # Optional: Nginx reverse proxy
  nginx:
    image: nginx:alpine
    ports:
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
      - frontend
    restart: unless-stopped
```

**Run:**
```bash
docker-compose up -d
```

---

## Cloud Deployment

### AWS Deployment

#### Architecture
```
CloudFront (CDN)
    ↓
S3 (Frontend Static Files)

ALB (Load Balancer)
    ↓
ECS/Fargate (Backend Containers)
    ↓
RDS PostgreSQL (Database - optional)
```

#### Frontend (S3 + CloudFront)

```bash
# 1. Create S3 bucket
aws s3 mb s3://sentinel-ai-frontend

# 2. Upload build
npm run build
aws s3 sync build/ s3://sentinel-ai-frontend

# 3. Configure S3 for static hosting
aws s3 website s3://sentinel-ai-frontend \
  --index-document index.html \
  --error-document index.html

# 4. Create CloudFront distribution (via Console or CLI)
```

#### Backend (ECS Fargate)

```bash
# 1. Build and push Docker image
aws ecr create-repository --repository-name sentinel-ai-backend

# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -t sentinel-ai-backend ./backend
docker tag sentinel-ai-backend:latest \
  YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/sentinel-ai-backend:latest

# Push
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/sentinel-ai-backend:latest

# 2. Create ECS cluster, task definition, and service via Console or Terraform
```

### Google Cloud Platform

#### Architecture
```
Cloud CDN
    ↓
Cloud Storage (Frontend)

Cloud Load Balancing
    ↓
Cloud Run (Backend)
    ↓
Cloud SQL (Database - optional)
```

#### Frontend (Cloud Storage)

```bash
# 1. Create bucket
gsutil mb gs://sentinel-ai-frontend

# 2. Upload build
npm run build
gsutil -m cp -r build/* gs://sentinel-ai-frontend

# 3. Make public
gsutil iam ch allUsers:objectViewer gs://sentinel-ai-frontend

# 4. Configure as website
gsutil web set -m index.html -e index.html gs://sentinel-ai-frontend
```

#### Backend (Cloud Run)

```bash
# 1. Build and push to Container Registry
gcloud builds submit --tag gcr.io/PROJECT_ID/sentinel-ai-backend ./backend

# 2. Deploy to Cloud Run
gcloud run deploy sentinel-ai-backend \
  --image gcr.io/PROJECT_ID/sentinel-ai-backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 2
```

### Heroku

```bash
# Backend
cd backend
heroku create sentinel-ai-backend
git push heroku main

# Frontend
cd frontend
npm run build
# Deploy to Heroku static buildpack or Netlify
```

---

## Configuration

### Environment Variables

**Frontend (.env):**
```env
REACT_APP_API_URL=https://api.sentinel-ai.example.com
REACT_APP_ENVIRONMENT=production
```

**Backend (.env):**
```env
ENVIRONMENT=production
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=https://sentinel-ai.example.com
LOG_LEVEL=INFO
```

### CORS Configuration

```python
# backend_api.py

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://sentinel-ai.example.com",
        "https://www.sentinel-ai.example.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

---

## Monitoring & Logging

### Application Logging

**Backend (Python):**
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

@app.post("/api/assess")
def assess_risk(request: AssessmentRequest):
    logger.info(f"Assessment requested: {request.scenario}")
    result = risk_engine.assess_risk(request)
    logger.info(f"Decision: {result.decision}, Risk: {result.compositeRisk:.2f}")
    return result
```

### Health Checks

**Backend:**
```python
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }
```

**Docker:**
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1
```

### Metrics (Prometheus)

```python
# Install: pip install prometheus-client

from prometheus_client import Counter, Histogram, make_asgi_app

# Metrics
assessment_count = Counter('assessments_total', 'Total assessments')
assessment_duration = Histogram('assessment_duration_seconds', 'Assessment duration')

# Mount metrics endpoint
metrics_app = make_asgi_app()
app.mount("/metrics", metrics_app)
```

### Error Tracking (Sentry)

```python
# Install: pip install sentry-sdk

import sentry_sdk

sentry_sdk.init(
    dsn="YOUR_SENTRY_DSN",
    traces_sample_rate=1.0,
)
```

### Log Aggregation

**Cloud Logging:**
- AWS CloudWatch
- Google Cloud Logging
- Azure Monitor

**Third-Party:**
- Datadog
- New Relic
- Splunk

---

## Performance Optimization

### Frontend

**Code Splitting:**
```javascript
import React, { lazy, Suspense } from 'react';

const SentinelAI = lazy(() => import('./SentinelAI'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SentinelAI />
    </Suspense>
  );
}
```

**Caching:**
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Backend

**Connection Pooling:**
```python
# If using database
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=10,
    max_overflow=20
)
```

**Caching:**
```python
from functools import lru_cache

@lru_cache(maxsize=1000)
def get_historical_risk(scenario: str) -> float:
    return historical_patterns[scenario]
```

---

## Security Checklist

- [ ] HTTPS enabled (SSL/TLS certificates)
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] Security headers configured
- [ ] Secrets in environment variables (not code)
- [ ] Regular dependency updates
- [ ] Monitoring and alerting enabled
- [ ] Backups configured (if using database)
- [ ] Access logs enabled

### Security Headers (Nginx)

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'" always;
```

---

## Troubleshooting

### Common Issues

**CORS Errors:**
```
Solution: Update CORS_ORIGINS in backend configuration
```

**Port Already in Use:**
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9
```

**Docker Build Fails:**
```bash
# Clear cache and rebuild
docker-compose down --volumes
docker-compose build --no-cache
docker-compose up
```

**502 Bad Gateway (Nginx):**
```
Solution: Check backend service is running, verify proxy_pass URL
```

---

## Scaling Considerations

### Horizontal Scaling

**Backend:**
- Multiple instances behind load balancer
- Session-less design (stateless API)
- Shared cache (Redis) if needed

**Database (if added):**
- Read replicas
- Connection pooling
- Query optimization

### Vertical Scaling

**Backend:**
- Increase worker count
- More CPU/RAM for containers
- Faster disk I/O

---

## Backup & Recovery

### Database Backups (if using)

```bash
# PostgreSQL
pg_dump sentinel_ai > backup_$(date +%Y%m%d).sql

# Automated daily backups
0 2 * * * /usr/bin/pg_dump sentinel_ai > /backups/backup_$(date +\%Y\%m\%d).sql
```

### Container Backups

```bash
# Save Docker images
docker save sentinel-ai-backend:latest | gzip > backend_backup.tar.gz
docker save sentinel-ai-frontend:latest | gzip > frontend_backup.tar.gz
```

---

## Maintenance

### Updates

```bash
# Frontend dependencies
npm update
npm audit fix

# Backend dependencies
pip install --upgrade -r requirements.txt

# Security patches
apt update && apt upgrade
```

### Monitoring

- Check logs daily
- Review error rates
- Monitor response times
- Track resource usage
- Set up alerts for anomalies

---

**Document Version:** 1.0  
**Last Updated:** February 11, 2026  
**For Support:** Contact development team
