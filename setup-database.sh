#!/bin/bash

echo "Setting up PostgreSQL database for Availability Booking System..."

# Check if PostgreSQL is running
if ! pg_isready -h localhost -p 5433 -U postgres; then
    echo "PostgreSQL is not running. Please start PostgreSQL first."
    echo "On macOS: brew services start postgresql"
    echo "On Ubuntu: sudo systemctl start postgresql"
    exit 1
fi

# Create database
echo "Creating database 'availability_system'..."
createdb -h localhost -p 5433 -U postgres availability_system

if [ $? -eq 0 ]; then
    echo "Database created successfully!"
else
    echo "Database might already exist or there was an error."
fi

# Run the seed script
echo "Running database seed..."
npm run seed

echo "Setup complete!" 