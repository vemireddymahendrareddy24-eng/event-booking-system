import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';

async function handler(req: AuthenticatedRequest, { params }: { params: { bookingId: string } }) {
  try {
    if (req.method === 'GET') {
      const booking = await prisma.booking.findUnique({
        where: { id: params.bookingId },
        include: {
          event: {
            select: {
              id: true,
              title: true,
              date: true,
              location: true,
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
      });

      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }

      // Check if user owns this booking or is admin
      if (booking.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      return NextResponse.json({ booking });
    }

    if (req.method === 'DELETE') {
      const booking = await prisma.booking.findUnique({
        where: { id: params.bookingId },
      });

      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }

      // Check if user owns this booking or is admin
      if (booking.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
      }

      // Don't allow deletion of paid bookings
      if (booking.paymentStatus === 'COMPLETED') {
        return NextResponse.json({ error: 'Cannot delete completed bookings' }, { status: 400 });
      }

      // Delete the booking (tickets will be deleted due to cascade)
      await prisma.booking.delete({
        where: { id: params.bookingId },
      });

      return NextResponse.json({ message: 'Booking deleted successfully' });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    console.error('Booking operation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process booking' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
export const DELETE = withAuth(handler);
