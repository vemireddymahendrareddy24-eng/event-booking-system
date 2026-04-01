import { PrismaClient, EventStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eventbooking.com' },
    update: {},
    create: {
      email: 'admin@eventbooking.com',
      name: 'System Admin',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  // Create organizer user
  const organizerPassword = await bcrypt.hash('organizer123', 12);
  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@eventbooking.com' },
    update: {},
    create: {
      email: 'organizer@eventbooking.com',
      name: 'Event Organizer',
      password: organizerPassword,
      role: 'ORGANIZER',
      status: 'ACTIVE',
    },
  });

  // Create customer user
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@eventbooking.com' },
    update: {},
    create: {
      email: 'customer@eventbooking.com',
      name: 'John Customer',
      password: customerPassword,
      role: 'CUSTOMER',
      status: 'ACTIVE',
    },
  });

  // Create sample events
  const events = [
    {
      title: 'Summer Music Festival',
      description: 'Join us for an amazing outdoor music festival featuring top artists from around the world. Three days of non-stop music, food, and fun!',
      date: new Date('2024-07-15T18:00:00Z'),
      location: 'Central Park, New York',
      category: 'music',
      status: EventStatus.PUBLISHED,
      organizerId: organizer.id,
      image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=400&fit=crop',
      ticketTypes: {
        create: [
          {
            name: 'General Admission',
            description: 'Access to all general areas',
            price: 89.99,
            quantity: 1000,
          },
          {
            name: 'VIP Pass',
            description: 'VIP area access + complimentary drinks',
            price: 249.99,
            quantity: 100,
          },
          {
            name: 'Early Bird',
            description: 'Limited early bird special',
            price: 69.99,
            quantity: 200,
          },
        ],
      },
    },
    {
      title: 'Tech Conference 2024',
      description: 'The biggest tech conference of the year featuring keynote speakers, workshops, and networking opportunities.',
      date: new Date('2024-09-20T09:00:00Z'),
      location: 'Convention Center, San Francisco',
      category: 'technology',
      status: EventStatus.PUBLISHED,
      organizerId: organizer.id,
      image: 'https://images.unsplash.com/photo-1540575161938-6db63fb17c16?w=800&h=400&fit=crop',
      ticketTypes: {
        create: [
          {
            name: 'Standard Ticket',
            description: 'Full conference access',
            price: 299.99,
            quantity: 500,
          },
          {
            name: 'Workshop Pass',
            description: 'Conference + workshop access',
            price: 499.99,
            quantity: 100,
          },
        ],
      },
    },
    {
      title: 'Food & Wine Expo',
      description: 'Experience the finest culinary delights and wines from renowned chefs and wineries.',
      date: new Date('2024-08-10T12:00:00Z'),
      location: 'Exhibition Hall, Chicago',
      category: 'food',
      status: EventStatus.PUBLISHED,
      organizerId: organizer.id,
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=400&fit=crop',
      ticketTypes: {
        create: [
          {
            name: 'Tasting Pass',
            description: 'Access to all tasting areas',
            price: 75.00,
            quantity: 300,
          },
          {
            name: 'VIP Experience',
            description: 'Tasting + meet & greet with chefs',
            price: 150.00,
            quantity: 50,
          },
        ],
      },
    },
  ];

  for (const eventData of events) {
    await prisma.event.create({
      data: eventData,
    });
  }

  // Create discount codes
  const discountCodes = [
    {
      code: 'SUMMER20',
      percentage: 20,
      maxUses: 100,
      validFrom: new Date(),
      validUntil: new Date('2024-08-31T23:59:59Z'),
      isActive: true,
    },
    {
      code: 'EARLYBIRD',
      percentage: 15,
      maxUses: 50,
      validFrom: new Date(),
      validUntil: new Date('2024-06-30T23:59:59Z'),
      isActive: true,
    },
  ];

  for (const discountData of discountCodes) {
    await prisma.discountCode.upsert({
      where: { code: discountData.code },
      update: {},
      create: discountData,
    });
  }

  console.log('✅ Database seeding completed!');
  console.log('\n👤 Test Users Created:');
  console.log('Admin: admin@eventbooking.com / admin123');
  console.log('Organizer: organizer@eventbooking.com / organizer123');
  console.log('Customer: customer@eventbooking.com / customer123');
  console.log('\n🎫 Sample Events Created');
  console.log('💳 Discount Codes: SUMMER20 (20% off), EARLYBIRD (15% off)');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
