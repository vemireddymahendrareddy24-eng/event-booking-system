import { NextRequest, NextResponse } from 'next/server';
import { withRole, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';

async function handler(req: AuthenticatedRequest) {
  try {
    const [
      totalUsers,
      totalEvents,
      totalBookings,
      totalRevenue,
      recentBookings,
      topEvents,
      userStats,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.event.count(),
      prisma.booking.count(),
      prisma.booking.aggregate({
        where: { paymentStatus: 'COMPLETED' },
        _sum: { totalAmount: true },
      }),
      prisma.booking.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          event: { select: { id: true, title: true } },
        },
      }),
      prisma.event.findMany({
        take: 5,
        orderBy: {
          bookings: {
            _count: 'desc',
          },
        },
        include: {
          organizer: { select: { name: true } },
          _count: {
            select: { bookings: true },
          },
        },
      }),
      prisma.user.groupBy({
        by: ['role'],
        _count: true,
      }),
    ]);

    return NextResponse.json({
      overview: {
        totalUsers,
        totalEvents,
        totalBookings,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
      },
      recentBookings,
      topEvents,
      userStats,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

export const GET = withRole(['ADMIN'])(handler);
