#!/bin/bash

# Vercel Deployment Script for Event Booking System
echo "🚀 Deploying Event Booking System to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Deploy to Vercel
echo "🌐 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment completed!"
echo ""
echo "📝 Next steps:"
echo "1. Configure environment variables in Vercel dashboard:"
echo "   - DATABASE_URL (your PostgreSQL connection string)"
echo "   - NEXTAUTH_URL (your Vercel deployment URL)"
echo "   - NEXTAUTH_SECRET (generate a secure 32+ character secret)"
echo "   - JWT_SECRET (generate a secure 32+ character secret)"
echo ""
echo "2. Set up a PostgreSQL database (recommended: Railway, Supabase, or PlanetScale)"
echo "3. Run database migrations on your production database"
echo ""
echo "🎉 Your Event Booking System is now live!"
