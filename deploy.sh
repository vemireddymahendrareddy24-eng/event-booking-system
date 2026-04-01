#!/bin/bash

# Event Booking System Deployment Script
echo "🚀 Starting Event Booking System Deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create SSL directory if it doesn't exist
mkdir -p ssl

# Check if SSL certificates exist
if [ ! -f "ssl/cert.pem" ] || [ ! -f "ssl/key.pem" ]; then
    echo "⚠️  SSL certificates not found. Generating self-signed certificates..."
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout ssl/key.pem \
        -out ssl/cert.pem \
        -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
    echo "🔐 Self-signed certificates generated. Replace with proper certificates for production."
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down

# Build and start containers
echo "🔨 Building and starting containers..."
docker-compose -f docker-compose.prod.yml up --build -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy

# Seed database (optional)
echo "🌱 Seeding database..."
docker-compose -f docker-compose.prod.yml exec app npm run db:seed

# Check if containers are running
echo "✅ Checking container status..."
docker-compose -f docker-compose.prod.yml ps

# Show logs
echo "📋 Showing application logs..."
docker-compose -f docker-compose.prod.yml logs app

echo "🎉 Deployment completed!"
echo "🌐 Your application should be available at:"
echo "   HTTP: http://localhost"
echo "   HTTPS: https://localhost"
echo ""
echo "📝 Notes:"
echo "   - Replace self-signed certificates with proper SSL certificates for production"
echo "   - Update .env.production with your actual domain and secrets"
echo "   - Configure your domain's DNS to point to this server"
echo "   - Set up proper firewall rules"
