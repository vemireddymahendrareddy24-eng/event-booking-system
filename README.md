# Event Ticket Booking and Management System

A full-stack, production-ready event ticket booking and management system built with Next.js, TypeScript, PostgreSQL, and Stripe.

## 🏗 Tech Stack

- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **Backend**: Next.js API Routes + Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: JWT with bcrypt
- **Payments**: Stripe integration
- **Deployment**: Docker support

## 👥 User Roles

- **Admin**: Manage users, events, and view system analytics
- **Event Organizer**: Create and manage events, view sales analytics
- **Customer**: Browse events, book tickets, manage bookings

## 🚀 Features

### 🔐 Authentication & Authorization
- User registration and login
- Role-based access control (RBAC)
- JWT token authentication
- Password hashing with bcrypt

### 🎟 Core Features

#### Admin Dashboard
- View all users with search and filtering
- Approve/reject event organizers
- Manage all events
- View system analytics (total users, revenue, tickets sold)
- Ban or suspend users

#### Organizer Dashboard
- Create, edit, delete events
- Upload event images
- Set ticket types (VIP, Regular, Early Bird)
- Set ticket quantity & pricing
- View ticket sales analytics
- Download attendee list (CSV)

#### Customer Features
- Browse events (filter by category, date, price)
- View event details page
- Select ticket quantity
- Secure checkout with Stripe
- Receive booking confirmation
- View booking history
- Download e-ticket (QR code)

### 🗂 Database Schema

The system includes comprehensive models for:
- Users (with roles and status)
- Events (with organizer relationships)
- Ticket Types (pricing and availability)
- Bookings (payment tracking)
- Tickets (QR code generation)
- Discount Codes (promotional codes)

### 🎨 UI Features
- Responsive design for all devices
- Clean dashboard layouts
- Card-based event listings
- Modal forms for create/edit operations
- Toast notifications
- Loading states
- Error handling

### 📊 Extra Features
- Search functionality
- Pagination
- Event categories
- Promo/discount codes
- Email confirmation (mock or SMTP)
- QR code generation for tickets
- Ticket validation endpoint (scan QR to verify)

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ 
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### 1. Clone the repository
```bash
git clone <repository-url>
cd event-booking-system
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/event_booking_db"

# JWT
JWT_SECRET="your-jwt-secret-here"

# Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_your-stripe-publishable-key"
STRIPE_SECRET_KEY="sk_test_your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"

# Email (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

### 4. Set up the database
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Seed the database with sample data
npx prisma db seed
```

### 5. Start the development server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🐳 Docker Setup

### Using Docker Compose (Recommended for production)

1. **Build and start all services:**
```bash
docker-compose up -d
```

2. **Run database migrations:**
```bash
docker-compose exec app npx prisma migrate deploy
```

3. **Access the application:**
- Frontend: `http://localhost:3000`
- Database: `localhost:5432`

### Individual Docker Commands

```bash
# Build the Docker image
docker build -t event-booking-system .

# Run the container
docker run -p 3000:3000 --env-file .env event-booking-system
```

## 🧪 Testing

### API Testing
The system includes comprehensive API endpoints. You can test them using tools like Postman or curl:

```bash
# Test user registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User","role":"CUSTOMER"}'

# Test user login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Database Seeding
Create sample data for testing:
```bash
npx prisma db seed
```

## 📁 Project Structure

```
event-booking-system/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   ├── admin/             # Admin dashboard pages
│   │   ├── organizer/         # Organizer dashboard pages
│   │   ├── auth/              # Authentication pages
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Homepage
│   ├── components/
│   │   ├── auth/              # Authentication components
│   │   └── ui/                # Reusable UI components
│   └── lib/
│       ├── auth.ts             # Authentication logic
│       ├── middleware.ts       # Route protection
│       ├── prisma.ts          # Prisma client
│       └── utils.ts           # Utility functions
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── public/
│   └── uploads/              # File uploads
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔧 Configuration

### Database Configuration
The system uses PostgreSQL with Prisma ORM. Make sure your PostgreSQL server is running and the connection string in `.env` is correct.

### Stripe Configuration
1. Create a Stripe account
2. Get your API keys from the Stripe dashboard
3. Add the keys to your `.env` file
4. Set up webhooks for payment confirmation

### Email Configuration (Optional)
For email notifications, configure SMTP settings in your `.env` file.

## 🚀 Deployment

### Production Deployment with Docker

1. **Build and deploy:**
```bash
docker-compose -f docker-compose.yml up -d
```

2. **Set up SSL certificates** for production (update nginx.conf)

3. **Configure environment variables** for production

### Manual Deployment

1. **Build the application:**
```bash
npm run build
```

2. **Set up production database**
3. **Configure environment variables**
4. **Run the production server:**
```bash
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed information
3. Join our community discussions

## 🔄 Updates & Maintenance

- Regularly update dependencies: `npm update`
- Keep database backups
- Monitor Stripe webhooks
- Update SSL certificates
- Review security patches

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies**
