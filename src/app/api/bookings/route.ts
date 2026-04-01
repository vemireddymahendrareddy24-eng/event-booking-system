import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createBookingSchema = z.object({
  eventId: z.string(),
  tickets: z.array(z.object({
    ticketTypeId: z.string(),
    quantity: z.number().min(1),
  })),
  discountCode: z.string().optional(),
});

async function handler(req: AuthenticatedRequest) {
  try {
    if (!req.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (req.method === 'GET') {
      const { searchParams } = new URL(req.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const status = searchParams.get('status');

      const where: any = { userId: req.user.id };
      
      if (status) {
        where.status = status;
      }

      const bookings = await prisma.booking.findMany({
        where,
        include: {
          event: {
            include: {
              organizer: {
                select: { id: true, name: true, email: true },
              },
            },
          },
          tickets: {
            include: {
              ticketType: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      });

      const total = await prisma.booking.count({ where });

      return NextResponse.json({
        bookings,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const validatedData = createBookingSchema.parse(body);

      const event = await prisma.event.findUnique({
        where: { id: validatedData.eventId },
        include: { ticketTypes: true },
      });

      if (!event) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      if (event.status !== 'PUBLISHED') {
        return NextResponse.json({ error: 'Event is not available for booking' }, { status: 400 });
      }

      let totalAmount = 0;
      const ticketsToCreate: any[] = [];

      for (const ticketRequest of validatedData.tickets) {
        const ticketType = event.ticketTypes.find((tt: any) => tt.id === ticketRequest.ticketTypeId);
        
        if (!ticketType) {
          return NextResponse.json({ error: 'Ticket type not found' }, { status: 404 });
        }

        if (ticketType.sold + ticketRequest.quantity > ticketType.quantity) {
          return NextResponse.json({ error: 'Not enough tickets available' }, { status: 400 });
        }

        totalAmount += ticketType.price * ticketRequest.quantity;

        for (let i = 0; i < ticketRequest.quantity; i++) {
          ticketsToCreate.push({
            ticketTypeId: ticketRequest.ticketTypeId,
            qrCode: `QR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          });
        }
      }

      if (validatedData.discountCode) {
        const discount = await prisma.discountCode.findUnique({
          where: { code: validatedData.discountCode },
        });

        if (discount && discount.isActive && discount.validFrom <= new Date() && discount.validUntil >= new Date()) {
          if (!discount.maxUses || discount.usedCount < discount.maxUses) {
            totalAmount = totalAmount * (1 - discount.percentage / 100);
            
            await prisma.discountCode.update({
              where: { id: discount.id },
              data: { usedCount: discount.usedCount + 1 },
            });
          }
        }
      }

      const booking = await prisma.booking.create({
        data: {
          userId: req.user.id,
          eventId: validatedData.eventId,
          totalAmount,
          tickets: {
            create: ticketsToCreate,
          },
        },
        include: {
          event: true,
          tickets: {
            include: {
              ticketType: true,
            },
          },
        },
      });

      for (const ticketRequest of validatedData.tickets) {
        await prisma.ticketType.update({
          where: { id: ticketRequest.ticketTypeId },
          data: {
            sold: {
              increment: ticketRequest.quantity,
            },
          },
        });
      }

      return NextResponse.json(booking, { status: 201 });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to process bookings' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const POST = withAuth(handler);
