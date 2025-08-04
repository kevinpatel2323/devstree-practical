# Setup Guide for Availability Booking System

## Prerequisites

### 1. Node.js Installation
Make sure you have Node.js v16 or higher installed:
```bash
node --version
npm --version
```

### 2. PostgreSQL Installation

#### Option A: Install PostgreSQL Locally

**macOS (using Homebrew):**
```bash
# Install PostgreSQL
brew install postgresql

# Start PostgreSQL service
brew services start postgresql
```

**Ubuntu/Debian:**
```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows:**
1. Download PostgreSQL from [PostgreSQL Download Center](https://www.postgresql.org/download/windows/)
2. Install PostgreSQL following the installation wizard
3. Start PostgreSQL service from Services or use pgAdmin

#### Option B: Use PostgreSQL Cloud Service
1. Create a free account at [Supabase](https://supabase.com) or [Railway](https://railway.app)
2. Create a new PostgreSQL database
3. Get your connection string and update the `.env` file:
   ```env
   DATABASE_HOST=your-host
   DATABASE_PORT=5432
   DATABASE_USERNAME=your-username
   DATABASE_PASSWORD=your-password
   DATABASE_NAME=your-database
   ```

## Application Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
```bash
# Copy environment file
cp env.example .env

# Edit .env file with your configuration
nano .env
```

### 3. Database Setup
```bash
# Create PostgreSQL database
createdb availability_system

# Or using psql
psql -U postgres -c "CREATE DATABASE availability_system;"

# Seed the database with initial users
npm run seed
```

### 4. Start the Application

**Development Mode:**
```bash
npm run start:dev
```

**Production Mode:**
```bash
npm run build
npm run start:prod
```

## Verification

### 1. Check Application Status
- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api

### 2. Test Authentication
Use the seeded users to test the API:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | admin |
| user1@example.com | user123 | user |
| user2@example.com | user123 | user |
| user3@example.com | user123 | user |

### 3. Test API Endpoints

**Login as Admin:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

**Login as User:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user1@example.com",
    "password": "user123"
  }'
```

## Troubleshooting

### PostgreSQL Connection Issues
1. **Check if PostgreSQL is running:**
   ```bash
   # macOS
   brew services list | grep postgresql
   
   # Ubuntu/Debian
   sudo systemctl status postgresql
   
   # Windows
   # Check Services app for PostgreSQL service
   ```

2. **Start PostgreSQL manually:**
   ```bash
   # macOS
   brew services start postgresql
   
   # Ubuntu/Debian
   sudo systemctl start postgresql
   
   # Windows
   # Start PostgreSQL service from Services
   ```

3. **Check PostgreSQL port:**
   ```bash
   # Check if port 5432 is listening
   lsof -i :5432
   ```

4. **Create database and user:**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE availability_system;
   
   # Create user (if needed)
   CREATE USER postgres WITH PASSWORD 'postgres';
   GRANT ALL PRIVILEGES ON DATABASE availability_system TO postgres;
   
   # Exit psql
   \q
   ```

### Application Issues
1. **Port already in use:**
   ```bash
   # Change port in .env file
   PORT=3001
   ```

2. **JWT Secret issues:**
   ```bash
   # Generate a new JWT secret
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **Database connection issues:**
   - Check PostgreSQL connection parameters in `.env`
   - Ensure PostgreSQL is running
   - Check network connectivity
   - Verify database exists: `psql -U postgres -l`

## Development Workflow

### 1. Start Development Environment
```bash
# Terminal 1: Start PostgreSQL
brew services start postgresql

# Terminal 2: Start application
npm run start:dev
```

### 2. Database Reset
```bash
# Clear and reseed database
npm run seed
```

### 3. Testing
```bash
# Run tests
npm run test

# Run with coverage
npm run test:cov
```

## Production Deployment

### 1. Environment Variables
Set production environment variables:
```env
NODE_ENV=production
DATABASE_HOST=your-production-host
DATABASE_PORT=5432
DATABASE_USERNAME=your-production-username
DATABASE_PASSWORD=your-production-password
DATABASE_NAME=your-production-database
JWT_SECRET=your-production-secret
PORT=3000
```

### 2. Build and Start
```bash
npm run build
npm run start:prod
```

### 3. Process Management
Use PM2 for production process management:
```bash
npm install -g pm2
pm2 start dist/main.js --name "availability-booking-system"
pm2 save
pm2 startup
```

## Security Considerations

1. **Change default JWT secret** in production
2. **Use strong passwords** for database users
3. **Enable PostgreSQL authentication** in production
4. **Use HTTPS** in production
5. **Set up proper CORS** configuration for your domain
6. **Implement rate limiting** for API endpoints
7. **Use environment variables** for all sensitive data
8. **Regular database backups** for PostgreSQL

## Support

If you encounter issues:
1. Check the logs for error messages
2. Verify PostgreSQL is running and accessible
3. Ensure all environment variables are set correctly
4. Check the Swagger documentation at http://localhost:3000/api
5. Use the provided Postman collection for testing
6. Verify database connection with `psql -U postgres -d availability_system` 