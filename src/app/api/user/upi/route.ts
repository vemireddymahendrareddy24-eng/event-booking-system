import { NextRequest, NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateUPISchema = z.object({
  upiAddress: z.string().optional(),
});

async function handler(req: AuthenticatedRequest) {
  try {
    if (req.method === 'PUT') {
      const body = await req.json();
      const validatedData = updateUPISchema.parse(body);

      const user = await prisma.user.update({
        where: { id: req.user!.id },
        data: { upiAddress: validatedData.upiAddress },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          upiAddress: true,
        },
      });

      return NextResponse.json({ user });
    }

    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update UPI address' },
      { status: 500 }
    );
  }
}

export const PUT = withAuth(handler);
