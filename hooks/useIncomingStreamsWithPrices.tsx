import { useMemo } from 'react';
import { StreamApiData } from '@/helpers/stream';
import { EnhancedStreamData } from '@/services/tokenPriceService';
import {useTokenPrices} from "@/hooks/useTokenPrices"
import {enhanceStreamsWithPrices} from "@/helpers/enhanceStreamsWithPrices";

export type StreamStats = {
  total: number;
  active: number;
  ended: number;
  pending: number;
  cancelled: number;
};

export type ComprehensiveStreamStats = {
  total: number;
  statusBreakdown: {
    active: number;
    ended: number;
    pending: number;
    cancelled: number;
  };
  percentages: {
    active: number;
    ended: number;
    pending: number;
    cancelled: number;
  };
  // Add USD value stats
  totalUsdValue: number;
  averageUsdValue: number;
};

export const useIncomingStreamsWithPrices = (
  incomingData: StreamApiData[],
  currentUserAddress: string
): {
  incomingStreams: EnhancedStreamData[];
  stats: ComprehensiveStreamStats;
  // Legacy format for backward compatibility
  legacyStats: StreamStats;
  // Loading states
  isPricesLoading: boolean;
  pricesError: any;
} => {
  // Use only incoming streams
  const incomingStreams = useMemo(() => {
    return incomingData || [];
  }, [incomingData]);

  // Fetch token prices for incoming streams only
  const { 
    data: tokenPrices = [], 
    isLoading: isPricesLoading, 
    error: pricesError 
  } = useTokenPrices(incomingStreams);

  // Enhance streams with price data and calculate stats
  return useMemo(() => {
    // Enhance streams with USD values
    const enhancedStreams = enhanceStreamsWithPrices(incomingStreams, tokenPrices);
    
    // Normalize user address once
    const normalizedUserAddress = currentUserAddress !== undefined ? currentUserAddress.toLowerCase() : "";

    // Initialize comprehensive stats object
    const initComprehensiveStats = (): ComprehensiveStreamStats => ({
      total: 0,
      statusBreakdown: {
        active: 0,
        ended: 0,
        pending: 0,
        cancelled: 0
      },
      percentages: {
        active: 0,
        ended: 0,
        pending: 0,
        cancelled: 0
      },
      totalUsdValue: 0,
      averageUsdValue: 0
    });

    // Initialize legacy stats object for backward compatibility
    const initLegacyStats = (): StreamStats => ({
      total: 0,
      active: 0,
      ended: 0,
      pending: 0,
      cancelled: 0
    });

    const stats = initComprehensiveStats();
    const legacyStats = initLegacyStats();

    // Single pass for stats calculation (only incoming streams)
    const streamsWithStats = enhancedStreams.map(stream => {
      // Verify this is an incoming stream (recipient matches current user)
      const normalizedRecipient = stream.recipient.toLowerCase();
      const isIncoming = normalizedRecipient === normalizedUserAddress;

      if (isIncoming) {
        // Overall stats
        stats.total++;
        stats.statusBreakdown[stream.status]++;
        stats.totalUsdValue += stream.usdValue || 0;
        legacyStats.total++;
        legacyStats[stream.status]++;
      }

      return stream;
    });

    // Calculate percentages and averages for comprehensive stats
    const calculateStatsExtras = (statsObj: ComprehensiveStreamStats) => {
      // Percentages
      if (statsObj.total === 0) {
        statsObj.percentages = { active: 0, ended: 0, pending: 0, cancelled: 0 };
        statsObj.averageUsdValue = 0;
        return;
      }
      
      statsObj.percentages = {
        active: Number(((statsObj.statusBreakdown.active / statsObj.total) * 100).toFixed(1)),
        ended: Number(((statsObj.statusBreakdown.ended / statsObj.total) * 100).toFixed(1)),
        pending: Number(((statsObj.statusBreakdown.pending / statsObj.total) * 100).toFixed(1)),
        cancelled: Number(((statsObj.statusBreakdown.cancelled / statsObj.total) * 100).toFixed(1))
      };

      // Average USD value
      statsObj.averageUsdValue = statsObj.totalUsdValue / statsObj.total;
    };

    calculateStatsExtras(stats);

    // Sort only once at the end
    const sortedStreams = streamsWithStats.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return timeB - timeA;
    });

    return {
      incomingStreams: sortedStreams,
      stats,
      // Legacy format for backward compatibility
      legacyStats,
      // Price loading states
      isPricesLoading,
      pricesError
    };
  }, [incomingStreams, tokenPrices, currentUserAddress, isPricesLoading, pricesError]);
};