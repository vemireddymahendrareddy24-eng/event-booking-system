import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Store OTPs in memory (in production, use Redis or database)
const otpStore = new Map<string, { otp: string; expires: number }>();

async function handler(req: NextRequest) {
  if (req.method !== 'POST') {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required' }, { status: 400 });
    }

    // Get stored OTP
    const storedData = otpStore.get(email);

    if (!storedData) {
      return NextResponse.json({ error: 'OTP not found or expired' }, { status: 400 });
    }

    // Check if OTP is expired
    if (Date.now() > storedData.expires) {
      otpStore.delete(email);
      return NextResponse.json({ error: 'OTP has expired' }, { status: 400 });
    }

    // Verify OTP
    if (storedData.otp !== otp) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    // Clear OTP after successful verification
    otpStore.delete(email);

    return NextResponse.json({ 
      message: 'OTP verified successfully' 
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to verify OTP' },
      { status: 500 }
    );
  }
}

export const POST = handler;
