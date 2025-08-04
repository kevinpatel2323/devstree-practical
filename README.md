# Availability Booking System

A role-based availability management system built with NestJS that allows users to set their availability and admins to view and book slots with intelligent slot management to prevent consecutive bookings.

## Features

- **JWT Authentication**: Secure authentication with JSON Web Tokens
- **Role-Based Access Control**: Admin and User roles with different permissions
- **Intelligent Slot Management**: 30-minute interval slot division with adjacent slot blocking
- **Date Range Validation**: Slots can only be created for today to 7 days ahead
- **Swagger Documentation**: Auto-generated API documentation
- **PostgreSQL Integration**: Reliable relational database storage

## Technology Stack

- **Backend Framework**: NestJS (Node.js)
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT (JSON Web Tokens)
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator, class-transformer

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (running on localhost:5433)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd availability-booking-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   DATABASE_HOST=localhost
   DATABASE_PORT=5433
   DATABASE_USERNAME=postgres
   DATABASE_PASSWORD=postgres
   DATABASE_NAME=availability_system
   JWT_SECRET=your-secret-key
   JWT_EXPIRES_IN=24h
   PORT=3000
   NODE_ENV=development
   ```

4. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb availability_system
   
   # Seed the database with initial users
   npm run seed
   ```

## Running the Application

### Development Mode
```bash
npm run start:dev
```

### Production Mode
```bash
npm run build
npm run start:prod
```

The application will be available at:
- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api

## Seeded Users

After running the seed script, the following users will be available:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | admin |
| user1@example.com | user123 | user |
| user2@example.com | user123 | user |
| user3@example.com | user123 | user |

## API Documentation

### Authentication

#### POST /auth/login
Authenticate users and return JWT token.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_string",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "admin@example.com",
      "name": "Admin User",
      "role": "admin"
    }
  }
}
```

### User Operations

#### POST /availability
Add user availability slots (User role only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "date": "2025-03-01",
  "startTime": "09:45",
  "endTime": "19:15"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Availability slots created successfully",
    "slotsCreated": 19,
    "slots": [
      {
        "date": "2025-03-01",
        "startTime": "09:45",
        "endTime": "10:15",
        "status": "available"
      }
    ]
  }
}
```

### Admin Operations

#### GET /admin/slots
View all user availability slots (Admin role only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `date` (optional): Filter by specific date (YYYY-MM-DD)
- `userId` (optional): Filter by specific user
- `status` (optional): Filter by status (available/booked)

**Response:**
```json
{
  "success": true,
  "data": {
    "2025-03-01": [
      {
        "slotId": "507f1f77bcf86cd799439011",
        "userId": "507f1f77bcf86cd799439012",
        "userName": "John Doe",
        "startTime": "10:00",
        "endTime": "10:30",
        "status": "available"
      }
    ]
  }
}
```

#### POST /admin/book-slot
Book an available slot (Admin role only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "userId": "507f1f77bcf86cd799439012",
  "date": "2025-03-01",
  "startTime": "10:00"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Slot booked successfully",
    "slotId": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "date": "2025-03-01",
    "startTime": "10:00",
    "endTime": "10:30",
    "bookedBy": "admin_id",
    "bookedAt": "2025-03-01T10:00:00.000Z"
  }
}
```

## Business Rules

### Slot Management
- **30-minute intervals**: All slots are automatically divided into 30-minute intervals
- **Date range**: Slots can only be created for today to 7 days ahead
- **Time format**: HH:MM (24-hour format)
- **Minimum duration**: 30 minutes

### Adjacent Slot Blocking
When a slot is booked:
1. The target slot is marked as "booked"
2. Adjacent slots (immediately before and after) are hidden from availability
3. This prevents consecutive bookings and ensures proper spacing

### Validation Rules
- Date must be between today and 7 days from today
- Start time must be before end time
- Time format must be HH:MM (24-hour)
- Minimum slot duration is 30 minutes
- Only users can create availability slots
- Only admins can view and book slots

## Project Structure

```
src/
├── app.module.ts              # Main application module
├── main.ts                    # Application entry point
├── auth/                      # Authentication module
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── dto/
│   └── strategies/
├── users/                     # Users module
│   ├── users.module.ts
│   ├── users.service.ts
│   └── entities/
├── availability/              # Availability module
│   ├── availability.module.ts
│   ├── availability.controller.ts
│   ├── availability.service.ts
│   ├── entities/
│   └── dto/
├── admin/                     # Admin module
│   ├── admin.module.ts
│   ├── admin.controller.ts
│   ├── admin.service.ts
│   └── dto/
├── common/                    # Shared utilities
│   ├── decorators/
│   ├── guards/
│   └── interceptors/
└── database/                  # Database utilities
    └── seeds/
```

## Testing

### Running Tests
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Postman Collection
Import the provided Postman collection to test all API endpoints with pre-configured requests.

## Development

### Available Scripts
- `npm run start:dev` - Start in development mode with hot reload
- `npm run build` - Build the application
- `npm run start:prod` - Start in production mode
- `npm run seed` - Seed the database with initial data
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run end-to-end tests

### Code Quality
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Error Handling

The application includes comprehensive error handling:

- **Validation Errors**: Automatic validation using class-validator
- **Authentication Errors**: JWT token validation and role-based access
- **Business Logic Errors**: Custom exceptions for business rule violations
- **Database Errors**: Proper error handling for database operations

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Role-Based Access**: Granular permissions based on user roles
- **Input Validation**: Comprehensive validation for all inputs
- **CORS Support**: Cross-origin resource sharing enabled

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the ISC License. 