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
      include: {
        referrals: {
          select: {
            address: true,
            createdAt: true,
            totalStreamed: true,
            streamCount: true,
            isActive: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const earnings = await prisma.referralEarning.findMany({
      where: { referrerAddress: session.address },
      orderBy: { createdAt: 'desc' }
    });

    const totalEarnings = earnings.reduce((sum, e) => sum + Number(e.commissionAmount), 0);
    const thisMonthEarnings = earnings
      .filter(e => {
        const earningDate = new Date(e.createdAt);
        const now = new Date();
        return earningDate.getMonth() === now.getMonth() && 
               earningDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + Number(e.commissionAmount), 0);

    const totalReferrals = user.referrals.length;
    const activeReferrals = user.referrals.filter(r => r.isActive).length;
    
    const getTier = (count: number) => {
      if (count >= 30) return 'platinum';
      if (count >= 16) return 'gold';
      if (count >= 6) return 'silver';
      return 'bronze';
    };

    const tier = getTier(activeReferrals);
    
    return NextResponse.json({
      stats: {
        totalReferrals: totalReferrals.toString(),
        totalEarned: `$${totalEarnings.toFixed(2)}`,
        thisMonth: `$${thisMonthEarnings.toFixed(2)}`,
        conversionRate: totalReferrals > 0 ? ((activeReferrals / totalReferrals) * 100).toFixed(1) + '%' : '0%',
        tier
      },
      referrals: user.referrals.map(r => ({
        id: r.address,
        address: r.address.slice(0, 20) + '...',
        joinedAt: r.createdAt.toISOString().split('T')[0],
        totalStreamed: r.totalStreamed.toString(),
        commission: (Number(r.totalStreamed) * 0.01).toFixed(2), // 1% commission
        status: r.isActive ? 'active' : 'pending',
        tier: getTier(1) // Individual referral tier logic
      })),
      earnings: {
        available: user.totalEarned.toString(),
        pending: user.pendingEarned.toString()
      }
    });

  } catch (error) {
    console.error('Error fetching referral stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}