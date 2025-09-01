import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    // Get current month boundaries
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Get all users who have referrals
    const users = await prisma.user.findMany({
      where: {
        referrals: {
          some: {}
        }
      },
      select: {
        address: true,
        referralCode: true,
        totalEarned: true,
        createdAt: true,
        referrals: {
          select: {
            address: true,
            totalStreamed: true,
            streamCount: true,
            isActive: true,
            createdAt: true
          }
        }
      }
    });

    // Process each user to get their monthly stats
    const leaderboardPromises = users.map(async (user) => {
      // Get this month's earnings
      const monthlyEarnings = await prisma.referralEarning.findMany({
        where: {
          referrerAddress: user.address,
          createdAt: {
            gte: startOfMonth,
            lte: endOfMonth
          }
        }
      });

      const monthlyEarningsTotal = monthlyEarnings.reduce(
        (sum, earning) => sum + Number(earning.commissionAmount), 
        0
      );

      // Count referrals made this month
      const monthlyReferrals = user.referrals.filter(referral => {
        const referralDate = new Date(referral.createdAt);
        return referralDate >= startOfMonth && referralDate <= endOfMonth;
      });

      // Get tier based on total active referrals
      const activeReferrals = user.referrals.filter(r => r.isActive);
      const getTier = (count: number) => {
        if (count >= 30) return 'platinum';
        if (count >= 16) return 'gold';
        if (count >= 6) return 'silver';
        return 'bronze';
      };

      const totalStreamed = user.referrals.reduce(
        (sum, r) => sum + Number(r.totalStreamed), 
        0
      );

      return {
        address: user.address,
        displayAddress: `${user.address.slice(0, 8)}...${user.address.slice(-6)}`,
        totalReferrals: user.referrals.length,
        monthlyReferrals: monthlyReferrals.length,
        activeReferrals: activeReferrals.length,
        totalEarnings: Number(user.totalEarned).toFixed(2),
        monthlyEarnings: monthlyEarningsTotal.toFixed(2),
        totalStreamed: totalStreamed.toFixed(2),
        tier: getTier(activeReferrals.length),
        joinedAt: user.createdAt.toISOString()
      };
    });

    const leaderboardData = await Promise.all(leaderboardPromises);

    // Sort by monthly earnings (primary) and total referrals (secondary)
    const sortedLeaderboard = leaderboardData
      .filter(user => parseFloat(user.monthlyEarnings) > 0 || user.monthlyReferrals > 0) // Only show users with activity this month
      .sort((a, b) => {
        const earningsDiff = parseFloat(b.monthlyEarnings) - parseFloat(a.monthlyEarnings);
        if (earningsDiff !== 0) return earningsDiff;
        return b.totalReferrals - a.totalReferrals; // Tiebreaker by total referrals
      })
      .map((user, index) => ({
        ...user,
        rank: index + 1
      }))
      .slice(0, 50); // Limit to top 50

    // Calculate some summary stats
    const totalMonthlyEarnings = leaderboardData.reduce(
      (sum, user) => sum + parseFloat(user.monthlyEarnings), 
      0
    );

    const totalMonthlyReferrals = leaderboardData.reduce(
      (sum, user) => sum + user.monthlyReferrals, 
      0
    );

    return NextResponse.json({
      success: true,
      leaderboard: sortedLeaderboard,
      metadata: {
        period: 'current_month',
        month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
        totalParticipants: sortedLeaderboard.length,
        totalMonthlyEarnings: totalMonthlyEarnings.toFixed(2),
        totalMonthlyReferrals,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch leaderboard',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}