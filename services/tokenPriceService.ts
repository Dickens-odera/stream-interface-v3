import React from "react"

import { StreamApiData } from '@/helpers/stream';
import { useQuery, useQueries } from '@tanstack/react-query';

export interface TokenPrice {
  address: string;
  symbol: string;
  price: number;
  chainId: number;
}

export interface EnhancedStreamData extends StreamApiData {
  usdValue?: number;
  tokenPrice?: number;
}

class TokenPriceService {
  private baseUrl = process.env.COINGECKO_DEMO_API_URL || 'https://api.coingecko.com/api/v3';
  private apiKey = process.env.COINGECKO_DEMO_API_KEY || 'CG-Hq4fXa2qz7QnBWm7q7sYJuws';

  // Chain ID to CoinGecko platform mapping
  //Source url(Demo API) = 'https://api.coingecko.com/api/v3/asset_platforms';
  private chainPlatforms: Record<number, string> = {
    //1: 'ethereum',
    137: 'polygon-pos',
    //42161: 'arbitrum-one',
    //10: 'optimistic-ethereum',
    //8453: 'base',
    //43114: 'avalanche',
    59144: 'linea',
    42220: 'celo',
    56: 'binance-smart-chain'
  };

  async fetchTokenPrices(tokenAddresses: { address: string; chainId: number }[]): Promise<TokenPrice[]> {
    try {
      // Group tokens by chain
      const tokensByChain = tokenAddresses.reduce((acc, token) => {
        const platform = this.chainPlatforms[token.chainId];
        if (!platform) return acc;
        
        if (!acc[platform]) acc[platform] = [];
        acc[platform].push(token.address.toLowerCase());
        return acc;
      }, {} as Record<string, string[]>);

      // Fetch prices for each chain
      const pricePromises = Object.entries(tokensByChain).map(async ([platform, addresses]) => {
        const uniqueAddresses = [...new Set(addresses)];
        const addressString = uniqueAddresses.join(',');
        
        const response = await fetch(
          `${this.baseUrl}/simple/token_price/${platform}?contract_addresses=${addressString}&vs_currencies=usd`,
          { 
            headers: { 
                'Accept': 'application/json',
                'x-cg-demo-api-key': `${this.apiKey}`,
                'Access-Control-Allow-Origin': '*' 
            },
            next: { revalidate: 300 } // Cache for 5 minutes
          }
        );
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        
        return Object.entries(data).map(([address, priceData]: [string, any]) => ({
          address: address.toLowerCase(),
          price: priceData.usd || 0,
          symbol: '', // Will be filled from stream data
          chainId: Object.keys(this.chainPlatforms).find(id => 
            this.chainPlatforms[parseInt(id)] === platform
          ) ? parseInt(Object.keys(this.chainPlatforms).find(id => 
            this.chainPlatforms[parseInt(id)] === platform
          )!) : 1
        }));
      });

      const results = await Promise.all(pricePromises);
      return results.flat();
    } catch (error) {
      console.warn('Failed to fetch token prices:', error);
      return [];
    }
  }

  async fetchSingleTokenPrice(address: string, chainId: number): Promise<number> {
    try {
      const platform = this.chainPlatforms[chainId];
      if (!platform) return 0;

      const response = await fetch(
        `${this.baseUrl}/simple/token_price/${platform}?contract_addresses=${address.toLowerCase()}&vs_currencies=usd`
      );
      
      if (!response.ok) return 0;
      const data = await response.json();
      
      return data[address.toLowerCase()]?.usd || 0;
    } catch {
      return 0;
    }
  }
}

export const tokenPriceService = new TokenPriceService();