import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from './auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    role: string;
    status: string;
  };
}

export function withAuth(handler: (req: AuthenticatedRequest, context?: any) => Promise<NextResponse>) {
  return async (req: NextRequest, context?: any) => {
    try {
      const token = req.headers.get('authorization')?.replace('Bearer ', '');
      
      if (!token) {
        return NextResponse.json({ error: 'No token provided' }, { status: 401 });
      }

      const decoded = AuthService.verifyToken(token);
      
      if (!decoded) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      const user = await AuthService.getUserById(decoded.id);
      
      if (!user || user.status !== 'ACTIVE') {
        return NextResponse.json({ error: 'User not found or inactive' }, { status: 401 });
      }

      (req as AuthenticatedRequest).user = {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
      };

      return handler(req as AuthenticatedRequest, context);
    } catch (error) {
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }
  };
}

export function withRole(roles: string[]) {
  return function(handler: (req: AuthenticatedRequest, context?: any) => Promise<NextResponse>) {
    return withAuth(async (req: AuthenticatedRequest, context?: any) => {
      if (!req.user || !roles.includes(req.user.role)) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
      return handler(req, context);
    });
  };
}
