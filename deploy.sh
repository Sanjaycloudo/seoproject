#!/bin/bash

echo "🚀 Starting SEO Pro Manager deployment..."

# Stop any running containers
echo "📦 Stopping existing containers..."
docker-compose down -v

# Remove old images to ensure clean build
echo "🧹 Cleaning up old images..."
docker-compose build --no-cache

# Start all services
echo "🔥 Starting all services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "📊 Checking service status..."
docker-compose ps

# Show logs for debugging
echo "📋 Recent logs:"
docker-compose logs --tail=20

echo ""
echo "✅ SEO Pro Manager deployed successfully!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:3001"
echo "🗄️  PostgreSQL: localhost:5432"
echo ""
echo "📧 Demo Login: admin@seopro.com / admin123"
echo "👤 Demo User: demo@seopro.com / demo123"
echo ""
echo "🔍 To view logs: docker-compose logs -f"
echo "🛑 To stop: docker-compose down"
echo ""