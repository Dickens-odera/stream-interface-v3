import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.address) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { referralCode } = await req.json();

    if (!referralCode) {
      return NextResponse.json({ error: 'Referral code is required' }, { status: 400 });
    }

    // Find the referrer
    const referrer = await prisma.user.findUnique({
      where: { referralCode },
      select: {
        address: true,
        referralCode: true,
        _count: {
          select: { referrals: true }
        }
      }
    });

    if (!referrer) {
      return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 });
    }

    if (referrer.address === session.address) {
      return NextResponse.json({ error: 'Cannot refer yourself' }, { status: 400 });
    }

    // Check if user already exists and has a referrer
    const existingUser = await prisma.user.findUnique({
      where: { address: session.address },
      select: {
        address: true,
        referredBy: true,
        referralCode: true
      }
    });

    if (existingUser?.referredBy) {
      return NextResponse.json({ 
        error: 'Already referred by someone',
        referredBy: existingUser.referredBy 
      }, { status: 400 });
    }

    // Generate unique referral code for new user
    const generateCode = () => {
      const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
      }
      return `REF_${result}`;
    };

    let newUserCode = existingUser?.referralCode;
    if (!newUserCode) {
      newUserCode = generateCode();
      while (await prisma.user.findUnique({ where: { referralCode: newUserCode } })) {
        newUserCode = generateCode();
      }
    }

    // Use transaction to ensure data consistency
    const result = await prisma.$transaction(async (tx) => {
      // Upsert the referred user
      const user = await tx.user.upsert({
        where: { address: session.address },
        update: { 
          referredBy: referralCode,
          referralCode: newUserCode,
          updatedAt: new Date()
        },
        create: {
          address: session.address as string,
          referredBy: referralCode,
          referralCode: newUserCode,
          environment: process.env.NODE_ENV || 'development',
          isActive: true,
          totalStreamed: 0,
          totalEarned: 0,
          streamCount: 0
        }
      });

      // Optional: Create a tier upgrade record if this is their first signup
      // You can add this if you want to track when users join
      /* 
      await tx.tierUpgrade.create({
        data: {
          userAddress: session.address,
          oldTier: 'none',
          newTier: 'bronze',
          triggerStreamId: 'signup'
        }
      });
      */

      return user;
    });

    return NextResponse.json({ 
      success: true,
      user: {
        address: result.address,
        referralCode: result.referralCode,
        referredBy: result.referredBy
      },
      referrer: {
        address: referrer.address,
        totalReferrals: referrer._count.referrals + 1
      }
    });

  } catch (error) {
    console.error('Error registering referral:', error);
    return NextResponse.json({ 
      error: 'Failed to register referral',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}