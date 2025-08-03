import React from "react"

import { StreamApiData } from '@/helpers/stream';
import { useQuery, useQueries } from '@tanstack/react-query';
import {tokenPriceService} from "@/services/tokenPriceService";

export const useTokenPrices = (streams: StreamApiData[]) => {
  // Extract unique token addresses and chain IDs
  const uniqueTokens = React.useMemo(() => {
    const tokenMap = new Map<string, { address: string; chainId: number; symbol: string }>();
    
    streams.forEach(stream => {
      const key = `${stream.tokenAddress}-${stream.chainId}`;
      if (!tokenMap.has(key)) {
        tokenMap.set(key, {
          address: stream.tokenAddress,
          chainId: stream.chainId,
          symbol: stream.tokenSymbol
        });
      }
    });
    
    return Array.from(tokenMap.values());
  }, [streams]);

  return useQuery({
    queryKey: ['tokenPrices', uniqueTokens.map(t => `${t.address}-${t.chainId}`).sort()],
    queryFn: () => tokenPriceService.fetchTokenPrices(uniqueTokens),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled: uniqueTokens.length > 0,
    retry: 2,
    retryDelay: 1000
  });
};