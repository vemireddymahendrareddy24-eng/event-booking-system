import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateEventSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  date: z.string().transform((str) => new Date(str)).optional(),
  location: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  image: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED']).optional(),
});

async function handler(req: AuthenticatedRequest, { params }: { params: { id: string } }) {
  try {
    const eventId = params.id;

    if (req.method === 'GET') {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          organizer: {
            select: { id: true, name: true, email: true },
          },
          ticketTypes: {
            include: {
              _count: {
                select: { tickets: true },
              },
            },
          },
          _count: {
            select: { bookings: true },
          },
        },
      });

      if (!event) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      return NextResponse.json(event);
    }

    if (req.method === 'PUT') {
      if (!req.user) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
      }

      const existingEvent = await prisma.event.findUnique({
        where: { id: eventId },
      });

      if (!existingEvent) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      if (req.user.role !== 'ADMIN' && existingEvent.organizerId !== req.user.id) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }

      const body = await req.json();
      const validatedData = updateEventSchema.parse(body);

      const event = await prisma.event.update({
        where: { id: eventId },
        data: validatedData,
        include: {
          organizer: {
            select: { id: true, name: true, email: true },
          },
          ticketTypes: true,
        },
      });

      return NextResponse.json(event);
    }

    if (req.method === 'DELETE') {
      if (!req.user) {
        return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
      }

      const existingEvent = await prisma.event.findUnique({
        where: { id: eventId },
      });

      if (!existingEvent) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      if (req.user.role !== 'ADMIN' && existingEvent.organizerId !== req.user.id) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }

      await prisma.event.delete({
        where: { id: eventId },
      });

      return NextResponse.json({ message: 'Event deleted successfully' });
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
      { error: error.message || 'Failed to process event' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const PUT = withAuth(handler);
export const DELETE = withAuth(handler);
