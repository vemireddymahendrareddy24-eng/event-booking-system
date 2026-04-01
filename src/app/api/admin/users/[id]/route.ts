import { NextRequest, NextResponse } from 'next/server';
import { withRole, AuthenticatedRequest } from '@/lib/middleware';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateUserSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED']).optional(),
  role: z.enum(['ADMIN', 'ORGANIZER', 'CUSTOMER']).optional(),
});

async function handler(req: AuthenticatedRequest, { params }: { params: { id: string } }) {
  try {
    const userId = params.id;

    if (req.method === 'PUT') {
      const body = await req.json();
      const validatedData = updateUserSchema.parse(body);

      const existingUser = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!existingUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      if (existingUser.id === req.user?.id) {
        return NextResponse.json({ error: 'Cannot modify your own account' }, { status: 400 });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: validatedData,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return NextResponse.json(user);
    }

    if (req.method === 'DELETE') {
      const existingUser = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!existingUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      if (existingUser.id === req.user?.id) {
        return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
      }

      await prisma.user.delete({
        where: { id: userId },
      });

      return NextResponse.json({ message: 'User deleted successfully' });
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
      { error: error.message || 'Failed to process user' },
      { status: 500 }
    );
  }
}

export const PUT = withRole(['ADMIN'])(handler);
export const DELETE = withRole(['ADMIN'])(handler);
