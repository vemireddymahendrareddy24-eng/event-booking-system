import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';

async function handler(req: AuthenticatedRequest) {
  try {
    if (req.method === 'GET') {
      const bookings = await prisma.booking.findMany({
        where: {
          userId: req.user!.id,
        },
        include: {
          event: {
            select: {
              id: true,
              title: true,
              date: true,
              location: true,
              category: true,
              image: true,
              status: true,
            },
          },
          tickets: {
            include: {
              ticketType: {
                select: {
                  name: true,
                  price: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return NextResponse.json({ bookings });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
