import { useMemo } from 'react';
import { StreamApiData } from '@/helpers/stream';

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
};

export const useCombinedStreams = (
  outgoingData: StreamApiData[],
  incomingData: StreamApiData[],
  currentUserAddress: string
): {
  combinedStreams: StreamApiData[];
  stats: ComprehensiveStreamStats;
  incomingStats: ComprehensiveStreamStats;
  outgoingStats: ComprehensiveStreamStats;
  // Legacy format for backward compatibility
  legacyStats: StreamStats;
  legacyIncomingStats: StreamStats;
  legacyOutgoingStats: StreamStats;
} => {
  return useMemo(() => {
    const outgoing = outgoingData || [];
    const incoming = incomingData || [];
    const combined = [...outgoing, ...incoming];

    // Normalize user address once
    const normalizedUserAddress = currentUserAddress.toLowerCase();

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
      }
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
    const streamsWithDirection = combined.map(stream => {
      // Overall stats
      stats.total++;
      stats.statusBreakdown[stream.status]++;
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
        legacyIncomingStats.total++;
        legacyIncomingStats[stream.status]++;
      }

      if (isOutgoing) {
        outgoingStats.total++;
        outgoingStats.statusBreakdown[stream.status]++;
        legacyOutgoingStats.total++;
        legacyOutgoingStats[stream.status]++;
      }

      return stream;
    });

    // Calculate percentages for comprehensive stats
    const calculatePercentages = (statsObj: ComprehensiveStreamStats) => {
      if (statsObj.total === 0) {
        statsObj.percentages = { active: 0, ended: 0, pending: 0, cancelled: 0 };
        return;
      }
      
      statsObj.percentages = {
        active: Number(((statsObj.statusBreakdown.active / statsObj.total) * 100).toFixed(1)),
        ended: Number(((statsObj.statusBreakdown.ended / statsObj.total) * 100).toFixed(1)),
        pending: Number(((statsObj.statusBreakdown.pending / statsObj.total) * 100).toFixed(1)),
        cancelled: Number(((statsObj.statusBreakdown.cancelled / statsObj.total) * 100).toFixed(1))
      };
    };

    calculatePercentages(stats);
    calculatePercentages(incomingStats);
    calculatePercentages(outgoingStats);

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
      legacyOutgoingStats
    };
  }, [outgoingData, incomingData, currentUserAddress]);
};