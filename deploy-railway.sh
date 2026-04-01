#!/bin/bash

# Railway Deployment Script for Event Booking System
echo "🚀 Deploying Event Booking System to Railway..."

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "📦 Installing Railway CLI..."
    npm install -g @railway/cli
fi

# Login to Railway (if not already logged in)
echo "🔐 Please login to Railway..."
railway login

# Initialize Railway project
echo "🏗️  Setting up Railway project..."
railway init

# Add PostgreSQL service
echo "🗄️  Adding PostgreSQL database..."
railway add postgresql

# Deploy application
echo "🌐 Deploying to Railway..."
railway up

echo "✅ Deployment completed!"
echo ""
echo "📝 Next steps:"
echo "1. Get your database URL: railway variables get DATABASE_URL"
echo "2. Configure other environment variables in Railway dashboard:"
echo "   - NEXTAUTH_URL (your Railway deployment URL)"
echo "   - NEXTAUTH_SECRET (generate a secure 32+ character secret)"
echo "   - JWT_SECRET (generate a secure 32+ character secret)"
echo ""
echo "3. Run database migrations:"
echo "   railway run npx prisma migrate deploy"
echo ""
echo "4. Seed the database (optional):"
echo "   railway run npm run db:seed"
echo ""
echo "🎉 Your Event Booking System is now live on Railway!"
