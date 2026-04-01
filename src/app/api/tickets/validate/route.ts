import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';

async function handler(req: AuthenticatedRequest) {
  try {
    if (req.method === 'POST') {
      const { qrCode } = await req.json();

      if (!qrCode) {
        return NextResponse.json({ error: 'QR code is required' }, { status: 400 });
      }

      const ticket = await prisma.ticket.findUnique({
        where: { qrCode },
        include: {
          booking: {
            include: {
              user: {
                select: { id: true, name: true, email: true },
              },
              event: {
                select: { id: true, title: true, date: true, location: true },
              },
            },
          },
          ticketType: {
            select: { id: true, name: true, price: true },
          },
        },
      });

      if (!ticket) {
        return NextResponse.json({ error: 'Invalid ticket' }, { status: 404 });
      }

      if (ticket.used) {
        return NextResponse.json({ error: 'Ticket already used' }, { status: 400 });
      }

      if (ticket.booking.status !== 'CONFIRMED' || ticket.booking.paymentStatus !== 'COMPLETED') {
        return NextResponse.json({ error: 'Ticket not valid' }, { status: 400 });
      }

      if (req.user?.role === 'ORGANIZER' || req.user?.role === 'ADMIN') {
        await prisma.ticket.update({
          where: { id: ticket.id },
          data: { used: true },
        });

        return NextResponse.json({
          valid: true,
          ticket: {
            ...ticket,
            used: true,
          },
        });
      }

      return NextResponse.json({
        valid: true,
        ticket,
      });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Ticket validation failed' },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
