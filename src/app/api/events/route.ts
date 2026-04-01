import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.string().transform((str) => new Date(str)),
  location: z.string().min(1),
  category: z.string().min(1),
  image: z.string().optional(),
  ticketTypes: z.array(z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    price: z.number().min(0),
    quantity: z.number().min(1),
  })).min(1),
});

async function handler(req: AuthenticatedRequest) {
  try {
    if (req.method === 'GET') {
      const { searchParams } = new URL(req.url);
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const category = searchParams.get('category');
      const search = searchParams.get('search');
      const status = searchParams.get('status') || 'PUBLISHED';

      const where: any = { status };
      
      if (category) {
        where.category = category;
      }
      
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
        ];
      }

      const events = await prisma.event.findMany({
        where,
        include: {
          organizer: {
            select: { id: true, name: true, email: true },
          },
          ticketTypes: true,
          _count: {
            select: { bookings: true },
          },
        },
        orderBy: { date: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      });

      const total = await prisma.event.count({ where });

      return NextResponse.json({
        events,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    }

    if (req.method === 'POST') {
      if (!req.user || (req.user.role !== 'ORGANIZER' && req.user.role !== 'ADMIN')) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }

      const body = await req.json();
      const validatedData = createEventSchema.parse(body);

      const event = await prisma.event.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          date: validatedData.date,
          location: validatedData.location,
          category: validatedData.category,
          image: validatedData.image,
          status: 'PUBLISHED',
          organizerId: req.user.id,
          ticketTypes: {
            create: validatedData.ticketTypes,
          },
        },
        include: {
          ticketTypes: true,
          organizer: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      return NextResponse.json(event, { status: 201 });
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
      { error: error.message || 'Failed to process events' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const POST = withAuth(handler);
