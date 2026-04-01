# Event Booking System Deployment Guide

## 🚀 Quick Deployment

### Prerequisites
- Docker & Docker Compose installed
- Server with at least 2GB RAM
- Domain name (for production)

### 1. Clone and Setup
```bash
git clone <your-repo-url>
cd event-booking-system
```

### 2. Configure Environment
```bash
# Copy and edit production environment file
cp .env.production .env.local

# Update these values in .env.local:
# - DB_PASSWORD: Secure database password
# - NEXTAUTH_URL: Your domain (https://your-domain.com)
# - NEXTAUTH_SECRET: Generate a secure 32+ character secret
# - JWT_SECRET: Generate a secure 32+ character secret
```

### 3. Deploy
```bash
# Make deploy script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

## 🌐 Deployment Options

### Option 1: Local Server Deployment
Run the deployment script on your server:
```bash
./deploy.sh
```

### Option 2: Cloud Platform Deployment

#### Vercel (Recommended for Next.js)
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel --prod`
3. Configure environment variables in Vercel dashboard

#### Railway
1. Connect your GitHub repo to Railway
2. Railway will auto-detect and deploy
3. Configure environment variables in Railway dashboard

#### DigitalOcean App Platform
1. Create a new app in DigitalOcean
2. Connect your GitHub repo
3. Use the provided Dockerfile
4. Configure environment variables

#### AWS ECS
1. Push your code to AWS ECR
2. Create ECS task definition
3. Set up Application Load Balancer
4. Configure SSL certificates

## 🔧 Configuration

### Environment Variables
- `DB_PASSWORD`: Secure database password
- `NEXTAUTH_URL`: Your application URL
- `NEXTAUTH_SECRET`: Authentication secret (32+ chars)
- `JWT_SECRET`: JWT signing secret (32+ chars)

### SSL Certificates
Replace the self-signed certificates in `ssl/` folder:
- `ssl/cert.pem`: Your SSL certificate
- `ssl/key.pem`: Your private key

### Database
- PostgreSQL database runs in Docker container
- Data persists in Docker volume
- Backups: `docker exec postgres pg_dump -U postgres event_booking_db > backup.sql`

## 📊 Monitoring

### Health Check
- Access: `https://your-domain.com/health`
- Returns: "healthy" status

### Logs
```bash
# View application logs
docker-compose -f docker-compose.prod.yml logs app

# View all logs
docker-compose -f docker-compose.prod.yml logs
```

### Performance
- Monitor container resource usage
- Set up application monitoring (New Relic, DataDog, etc.)
- Configure backup strategies

## 🔒 Security

### Production Security Checklist
- [ ] Replace self-signed SSL certificates
- [ ] Use strong, unique passwords
- [ ] Configure firewall rules
- [ ] Set up regular database backups
- [ ] Monitor application logs
- [ ] Update dependencies regularly
- [ ] Configure rate limiting
- [ ] Set up intrusion detection

### Firewall Rules
```bash
# Allow HTTP/HTTPS
sudo ufw allow 80
sudo ufw allow 443

# Allow SSH (if needed)
sudo ufw allow 22

# Enable firewall
sudo ufw enable
```

## 🔄 Updates

### Updating the Application
```bash
# Pull latest code
git pull

# Redeploy
./deploy.sh
```

### Database Migrations
The deployment script automatically runs migrations. For manual migrations:
```bash
docker-compose -f docker-compose.prod.yml exec app npx prisma migrate deploy
```

## 🐛 Troubleshooting

### Common Issues

1. **Container won't start**
   ```bash
   # Check logs
   docker-compose -f docker-compose.prod.yml logs app
   
   # Check container status
   docker-compose -f docker-compose.prod.yml ps
   ```

2. **Database connection failed**
   - Check DATABASE_URL in environment variables
   - Verify database container is running
   - Check database credentials

3. **SSL Certificate errors**
   - Verify certificate files exist in ssl/ folder
   - Check certificate validity
   - Ensure proper file permissions

4. **Port conflicts**
   - Check if ports 80/443 are available
   - Stop conflicting services

### Reset Deployment
```bash
# Stop and remove all containers
docker-compose -f docker-compose.prod.yml down -v

# Remove Docker images (optional)
docker system prune -a

# Redeploy
./deploy.sh
```

## 📞 Support

For deployment issues:
1. Check the logs above
2. Verify all environment variables
3. Ensure Docker is running properly
4. Check network connectivity

## 🎯 Next Steps

After successful deployment:
1. Configure your domain DNS
2. Set up proper SSL certificates (Let's Encrypt recommended)
3. Configure monitoring and alerts
4. Set up backup strategies
5. Configure email services
6. Set up analytics and logging
