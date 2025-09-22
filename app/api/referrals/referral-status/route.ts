import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.address) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { address: session.address },
      select: {
        referredBy: true,
        referralCode: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      success: true,
      hasReferrer: !!user?.referredBy,
      referredBy: user?.referredBy || null,
      hasReferralCode: !!user?.referralCode,
      referralCode: user?.referralCode || null,
      userExists: !!user,
      joinedAt: user?.createdAt?.toISOString() || null
    });

  } catch (error) {
    console.error('Error checking referral status:', error);
    return NextResponse.json({ 
      error: 'Failed to check referral status',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}