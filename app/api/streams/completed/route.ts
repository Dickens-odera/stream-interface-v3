import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { 
      streamId,
      amount,
      fromAddress,
      toAddress,
      tokenAddress,
      txHash,
      chainId,
      timestamp,
      startTime,
      endTime
    } = await req.json();

    if (!streamId || !amount || !fromAddress || !txHash) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existingStream = await prisma.processedStream.findUnique({
      where: { streamId }
    });

    if (existingStream) {
      return NextResponse.json({ message: 'Stream already processed' });
    }

    await prisma.processedStream.create({
      data: {
        streamId,
        fromAddress,
        toAddress,
        amount: amount.toString(),
        tokenAddress,
        txHash,
        chainId,
        timestamp: new Date(timestamp),
        startTime: new Date(startTime * 1000),
        endTime: new Date(endTime * 1000),
      }
    });

    await prisma.user.upsert({
      where: { address: fromAddress },
      update: {
        totalStreamed: { increment: amount },
        streamCount: { increment: 1 },
        isActive: true, 
      },
      create: {
        address: fromAddress,
        totalStreamed: amount,
        streamCount: 1,
        isActive: true,
        referralCode: await generateUniqueReferralCode(),
      }
    });

    // Check for referral relationship and process commission
    const streamer = await prisma.user.findUnique({
      where: { address: fromAddress },
      include: { referrer: true }
    });

    let referralEarning = null;

    if (streamer?.referrer) {
      // Get referrer's current stats for tier calculation
      const referrerStats = await prisma.user.findUnique({
        where: { address: streamer.referrer.address },
        include: { 
          referrals: { 
            where: { isActive: true } 
          } 
        }
      });

      if (referrerStats) {
        // Calculate commission rate based on tier
        const activeReferralCount = referrerStats.referrals.length;
        const commissionRate = getTierCommissionRate(activeReferralCount);
        const commissionAmount = amount * commissionRate;

        referralEarning = await prisma.referralEarning.create({
          data: {
            referrerAddress: streamer.referrer.address,
            refereeAddress: fromAddress,
            streamAmount: amount,
            commissionRate,
            commissionAmount,
            streamTxHash: txHash,
            //streamId,
            status: 'pending'
          }
        });

        // Update referrer's earnings
        await prisma.user.update({
          where: { address: streamer.referrer.address },
          data: {
            pendingEarned: { increment: commissionAmount },
            totalEarned: { increment: commissionAmount },
          }
        });

        // Check for tier upgrades
        const newTier = calculateTier(activeReferralCount + 1);
        const oldTier = calculateTier(activeReferralCount);
        
        if (newTier !== oldTier) {
          await prisma.tierUpgrade.create({
            data: {
              userAddress: streamer.referrer.address,
              oldTier,
              newTier,
              triggerStreamId: streamId,
            }
          });
        }
      }
    }

    return NextResponse.json({ 
      success: true,
      referralEarning: referralEarning ? {
        commissionAmount: referralEarning.commissionAmount,
        commissionRate: referralEarning.commissionRate,
      } : null
    });

  } catch (error) {
    console.error('Error processing stream completion:', error);
    return NextResponse.json({ error: 'Failed to process stream' }, { status: 500 });
  }
}

async function generateUniqueReferralCode(): Promise<string> {
  const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  let attempts = 0;
  
  while (attempts < 10) {
    let code = 'REF_';
    for (let i = 0; i < 8; i++) {
      code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    const exists = await prisma.user.findUnique({ where: { referralCode: code } });
    if (!exists) return code;
    
    attempts++;
  }
  
  throw new Error('Could not generate unique referral code');
}

function getTierCommissionRate(referralCount: number): number {
  if (referralCount >= 30) return 0.025; // 2.5% - Platinum
  if (referralCount >= 16) return 0.02;  // 2.0% - Gold  
  if (referralCount >= 6) return 0.015;  // 1.5% - Silver
  return 0.01; // 1.0% - Bronze
}

function calculateTier(referralCount: number): string {
  if (referralCount >= 30) return 'platinum';
  if (referralCount >= 16) return 'gold';
  if (referralCount >= 6) return 'silver';
  return 'bronze';
}