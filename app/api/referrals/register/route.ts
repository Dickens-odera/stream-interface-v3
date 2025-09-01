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

    const referrer = await prisma.user.findUnique({
      where: { referralCode }
    });

    if (!referrer) {
      return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 });
    }

    if (referrer.address === session.address) {
      return NextResponse.json({ error: 'Cannot refer yourself' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { address: session.address }
    });

    if (existingUser?.referredBy) {
      return NextResponse.json({ error: 'Already referred by someone' }, { status: 400 });
    }

    const generateCode = () => {
      const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
      let result = '';
      for (let i = 0; i < 8; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
      }
      return `REF_${result}`;
    };

    let newUserCode = generateCode();
    while (await prisma.user.findUnique({ where: { referralCode: newUserCode } })) {
      newUserCode = generateCode();
    }

    await prisma.user.upsert({
      where: { address: session.address },
      update: { 
        referredBy: referralCode,
        referralCode: newUserCode
      },
      create: {
        address: session.address,
        referredBy: referralCode,
        referralCode: newUserCode,
        environment: process.env.NODE_ENV
      }
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error registering referral:', error);
    return NextResponse.json({ error: 'Failed to register referral' }, { status: 500 });
  }
}