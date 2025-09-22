import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const environment = process.env.NODE_ENV || 'development';
  
  if (!session?.address) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Check if user exists and already has a referral code
    let user = await prisma.user.findUnique({
      where: { address: session.address },
      select: {
        id: true,
        address: true,
        referralCode: true,
        referredBy: true,
        totalEarned: true,
        totalStreamed: true,
        streamCount: true,
        isActive: true,
        createdAt: true
      }
    });

    // If user exists and has a referral code, return it
    if (user?.referralCode) {
      return NextResponse.json({ 
        success: true,
        code: user.referralCode,
        link: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?ref=${user.referralCode}`,
        user: {
          address: user.address,
          referredBy: user.referredBy,
          joinedAt: user.createdAt.toISOString(),
          isActive: user.isActive
        }
      });
    }

    // Generate unique referral code
    const generateCode = () => {
      const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
      }
      return `REF_${result}`;
    };

    let referralCode = generateCode();
    
    // Ensure uniqueness
    while (await prisma.user.findUnique({ where: { referralCode } })) {
      referralCode = generateCode();
    }

    // Create or update user with referral code
    user = await prisma.user.upsert({
      where: { address: session.address },
      update: { 
        referralCode,
        updatedAt: new Date(),
        // Ensure user is active when they generate a code
        isActive: true
      },
      create: {
        address: session.address,
        referralCode,
        environment: environment,
        totalEarned: 0,
        pendingEarned: 0,
        totalStreamed: 0,
        streamCount: 0,
        isActive: true
      },
      select: {
        id: true,
        address: true,
        referralCode: true,
        referredBy: true,
        totalEarned: true,
        totalStreamed: true,
        streamCount: true,
        isActive: true,
        createdAt: true
      }
    });

    return NextResponse.json({ 
      success: true,
      code: referralCode,
      link: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?ref=${referralCode}`,
      user: {
        address: user.address,
        referredBy: user.referredBy,
        joinedAt: user.createdAt.toISOString(),
        isActive: user.isActive
      }
    });

  } catch (error) {
    console.error('Error generating referral code:', error);
    return NextResponse.json({ 
      error: 'Failed to generate referral code',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}