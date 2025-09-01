import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const environment = process.env.NODE_ENV;
  
  if (!session?.address) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let user = await prisma.user.findUnique({
      where: { address: session.address }
    });

    if (user?.referralCode && user.environment?.toLowerCase() == environment.toLowerCase()) {
      return NextResponse.json({ 
        code: user.referralCode,
        link: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?ref=${user.referralCode}`
      });
    }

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

    user = await prisma.user.upsert({
      where: { address: session.address },
      update: { referralCode },
      create: {
        address: session.address,
        referralCode,
        environment: process.env.NODE_ENV
      }
    });

    return NextResponse.json({ 
      code: referralCode,
      link: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?ref=${referralCode}`
    });

  } catch (error) {
    console.error('Error generating referral code:', error);
    return NextResponse.json({ error: 'Failed to generate code' }, { status: 500 });
  }
}