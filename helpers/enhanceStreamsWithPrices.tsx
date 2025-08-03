import React from "react"

import { StreamApiData } from '@/helpers/stream';
import { useQuery, useQueries } from '@tanstack/react-query';
import {TokenPrice, EnhancedStreamData} from "@/services/tokenPriceService";

export const enhanceStreamsWithPrices = (
  streams: StreamApiData[], 
  tokenPrices: TokenPrice[]
): EnhancedStreamData[] => {
  // Create price lookup map for O(1) access
  const priceMap = new Map<string, number>();
  tokenPrices.forEach(price => {
    const key = `${price.address.toLowerCase()}-${price.chainId}`;
    priceMap.set(key, price.price);
  });

  return streams.map(stream => {
    const key = `${stream.tokenAddress.toLowerCase()}-${stream.chainId}`;
    const tokenPrice = priceMap.get(key) || 0;
    
    // Calculate USD value from deposit amount
    const depositValue = parseFloat(stream.deposit.toString()) / Math.pow(10, stream.decimals);
    const usdValue = depositValue * tokenPrice;

    return {
      ...stream,
      tokenPrice,
      usdValue
    };
  });
};