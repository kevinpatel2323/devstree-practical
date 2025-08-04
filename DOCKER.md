# Docker Containerization Guide

This guide explains how to run the Availability Booking System using Docker containers.

## 🐳 Docker Setup

### Prerequisites
- Docker Desktop installed and running
- Docker Compose installed
- Git (for cloning the repository)

## 📁 Docker Files

### Production Files
- `Dockerfile` - Multi-stage build for production
- `docker-compose.yml` - Production services orchestration
- `Dockerfile.seed` - Database seeding service

### Development Files
- `Dockerfile.dev` - Development build with hot reload
- `docker-compose.dev.yml` - Development services orchestration

### Configuration Files
- `.dockerignore` - Excludes unnecessary files from build context

## 🚀 Quick Start

### 1. Production Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 2. Development Environment

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop development services
docker-compose -f docker-compose.dev.yml down
```

### 3. Database Seeding

```bash
# Seed the database (production)
docker-compose --profile seed up seed

# Seed the database (development)
docker-compose -f docker-compose.dev.yml --profile seed up seed
```

## 🔧 Service Architecture

### Production Services

1. **PostgreSQL Database**
   - Image: `postgres:15-alpine`
   - Port: `5433:5432`
   - Volume: `postgres_data`
   - Health check enabled

2. **NestJS Application**
   - Multi-stage build
   - Port: `3000:3000`
   - Production optimized
   - Health check enabled

3. **Database Seeding** (Optional)
   - Runs once to populate initial data
   - Uses profile: `seed`

### Development Services

1. **PostgreSQL Database**
   - Same as production
   - Volume: `postgres_data_dev`

2. **NestJS Application**
   - Development build with hot reload
   - Volume mounted for live code changes
   - All dependencies included

## 📊 Container Management

### View Running Containers
```bash
# All containers
docker ps

# Application specific
docker-compose ps
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app

# Development logs
docker-compose -f docker-compose.dev.yml logs -f
```

### Access Container Shell
```bash
# Application container
docker-compose exec app sh

# Database container
docker-compose exec postgres psql -U postgres -d availability_system
```

### Database Operations
```bash
# Connect to database
docker-compose exec postgres psql -U postgres -d availability_system

# Backup database
docker-compose exec postgres pg_dump -U postgres availability_system > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres -d availability_system < backup.sql
```

## 🔍 Health Checks

### Application Health
```bash
# Check application health
curl http://localhost:3000/api

# Check database health
docker-compose exec postgres pg_isready -U postgres
```

### Container Health
```bash
# View health status
docker-compose ps

# Check specific service
docker inspect availability_app
```

## 🛠️ Development Workflow

### 1. Start Development Environment
```bash
# Start services
docker-compose -f docker-compose.dev.yml up -d

# Wait for services to be ready
docker-compose -f docker-compose.dev.yml logs -f
```

### 2. Make Code Changes
- Edit files in your local directory
- Changes are automatically reflected in the container
- Hot reload will restart the application

### 3. Database Changes
```bash
# Access database
docker-compose exec postgres psql -U postgres -d availability_system

# Reset database
docker-compose down -v
docker-compose up -d
```

### 4. Testing
```bash
# Run tests in container
docker-compose exec app npm run test

# Run e2e tests
docker-compose exec app npm run test:e2e
```

## 🚀 Production Deployment

### 1. Build Production Images
```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build app
```

### 2. Deploy to Production
```bash
# Start production services
docker-compose up -d

# Verify deployment
docker-compose ps
curl http://localhost:3000/api
```

### 3. Environment Variables
Create a `.env` file for production:
```env
NODE_ENV=production
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your-secure-password
DATABASE_NAME=availability_system
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
PORT=3000
```

## 📈 Monitoring and Logs

### View Application Logs
```bash
# Real-time logs
docker-compose logs -f app

# Last 100 lines
docker-compose logs --tail=100 app
```

### Monitor Resource Usage
```bash
# Container stats
docker stats

# Service stats
docker-compose top
```

### Database Monitoring
```bash
# Connect to database
docker-compose exec postgres psql -U postgres -d availability_system

# View active connections
SELECT * FROM pg_stat_activity;
```

## 🔒 Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use Docker secrets for sensitive data in production
- Rotate JWT secrets regularly

### 2. Network Security
- Services communicate through Docker network
- External access only through exposed ports
- Database not exposed to external network

### 3. Container Security
- Non-root user in production containers
- Minimal base images (Alpine Linux)
- Regular security updates

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Check what's using the port
   lsof -i :3000
   lsof -i :5433
   
   # Stop conflicting services
   docker-compose down
   ```

2. **Database Connection Issues**
   ```bash
   # Check database health
   docker-compose exec postgres pg_isready -U postgres
   
   # Restart database
   docker-compose restart postgres
   ```

3. **Application Won't Start**
   ```bash
   # Check logs
   docker-compose logs app
   
   # Rebuild application
   docker-compose build app
   docker-compose up -d
   ```

4. **Permission Issues**
   ```bash
   # Fix file permissions
   sudo chown -R $USER:$USER .
   
   # Rebuild containers
   docker-compose down
   docker-compose build --no-cache
   docker-compose up -d
   ```

### Debug Commands
```bash
# Check container status
docker-compose ps

# View detailed container info
docker inspect availability_app

# Check container logs
docker-compose logs app

# Access container shell
docker-compose exec app sh

# Check network connectivity
docker-compose exec app ping postgres
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Node.js Docker Image](https://hub.docker.com/_/node)

## 🎯 Next Steps

1. **CI/CD Pipeline**: Set up automated testing and deployment
2. **Monitoring**: Add Prometheus and Grafana for metrics
3. **Backup Strategy**: Implement automated database backups
4. **Scaling**: Configure load balancing and horizontal scaling
5. **Security**: Implement container scanning and vulnerability management 