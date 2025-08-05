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

export const useCombinedStreamsWithPrices = (
  outgoingData: StreamApiData[],
  incomingData: StreamApiData[],
  currentUserAddress: string
): {
  combinedStreams: EnhancedStreamData[];
  stats: ComprehensiveStreamStats;
  incomingStats: ComprehensiveStreamStats;
  outgoingStats: ComprehensiveStreamStats;
  // Legacy format for backward compatibility
  legacyStats: StreamStats;
  legacyIncomingStats: StreamStats;
  legacyOutgoingStats: StreamStats;
  // Loading states
  isPricesLoading: boolean;
  pricesError: any;
} => {
  // Combine streams first
  const combinedStreams = useMemo(() => {
    const outgoing = outgoingData || [];
    const incoming = incomingData || [];
    return [...outgoing, ...incoming];
  }, [outgoingData, incomingData]);

  // Fetch token prices for all unique tokens
  const { 
    data: tokenPrices = [], 
    isLoading: isPricesLoading, 
    error: pricesError 
  } = useTokenPrices(combinedStreams);

  // Enhance streams with price data and calculate stats
  return useMemo(() => {
    // Enhance streams with USD values
    const enhancedStreams = enhanceStreamsWithPrices(combinedStreams, tokenPrices);
    
    // Normalize user address once
    const normalizedUserAddress = currentUserAddress !== undefined ? currentUserAddress.toLowerCase() : "";

    // Initialize comprehensive stats objects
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

    // Initialize legacy stats objects for backward compatibility
    const initLegacyStats = (): StreamStats => ({
      total: 0,
      active: 0,
      ended: 0,
      pending: 0,
      cancelled: 0
    });

    const stats = initComprehensiveStats();
    const incomingStats = initComprehensiveStats();
    const outgoingStats = initComprehensiveStats();
    
    const legacyStats = initLegacyStats();
    const legacyIncomingStats = initLegacyStats();
    const legacyOutgoingStats = initLegacyStats();

    // Single pass for stats and direction detection
    const streamsWithDirection = enhancedStreams.map(stream => {
      // Overall stats
      stats.total++;
      stats.statusBreakdown[stream.status]++;
      stats.totalUsdValue += stream.usdValue || 0;
      legacyStats.total++;
      legacyStats[stream.status]++;

      // Determine direction (normalize once per stream)
      const normalizedRecipient = stream.recipient.toLowerCase();
      const normalizedSender = stream.sender.toLowerCase();

      const isIncoming = normalizedRecipient === normalizedUserAddress;
      const isOutgoing = normalizedSender === normalizedUserAddress;

      if (isIncoming) {
        incomingStats.total++;
        incomingStats.statusBreakdown[stream.status]++;
        incomingStats.totalUsdValue += stream.usdValue || 0;
        legacyIncomingStats.total++;
        legacyIncomingStats[stream.status]++;
      }

      if (isOutgoing) {
        outgoingStats.total++;
        outgoingStats.statusBreakdown[stream.status]++;
        outgoingStats.totalUsdValue += stream.usdValue || 0;
        legacyOutgoingStats.total++;
        legacyOutgoingStats[stream.status]++;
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
    calculateStatsExtras(incomingStats);
    calculateStatsExtras(outgoingStats);

    // Sort only once at the end
    const sortedStreams = streamsWithDirection.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return timeB - timeA;
    });

    return {
      combinedStreams: sortedStreams,
      stats,
      incomingStats,
      outgoingStats,
      // Legacy format for backward compatibility
      legacyStats,
      legacyIncomingStats,
      legacyOutgoingStats,
      // Price loading states
      isPricesLoading,
      pricesError
    };
  }, [combinedStreams, tokenPrices, currentUserAddress, isPricesLoading, pricesError]);
};