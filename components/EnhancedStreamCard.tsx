"use client";

import React, { useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, Clock, CheckCircle2, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAccount } from "wagmi";
import { StreamApiData } from "@/helpers/stream";
import { getTokenInfo } from '@/helpers/tokens';
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";

// Enhanced type definitions
interface StatusConfig {
  badge: string;
  icon: React.ReactNode;
  pulse: boolean;
}

interface StreamMetrics {
  totalValue: number;
  streamedValue: number;
  remainingValue: number;
}

export function EnhancedStreamCard({
  id,
  tokenSymbol,
  tokenAddress,
  deposit,
  recipient,
  sender,
  streamedPercentage,
  ratePerSecond,
  status,
  chainId,
  decimals,
  startTime,
  stopTime
}: StreamApiData) {
  const router = useRouter();
  const { address: activeUserAddress } = useAccount();

  // Memoized calculations for better performance
  const direction = useMemo(() => 
    activeUserAddress === sender ? "outgoing" : "incoming", 
    [activeUserAddress, sender]
  );

  const address = useMemo(() => 
    direction === "incoming" ? sender : recipient, 
    [direction, sender, recipient]
  );

  // Enhanced status styling with dark theme support
  const getStatusStyles = useCallback((status: string): StatusConfig => {
    switch (status?.toLowerCase()) {
      case "active":
        return {
          badge: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm ring-1 ring-emerald-500/20",
          icon: <Play className="w-3 h-3 fill-current" />,
          pulse: true
        };
      case "completed":
      case "ended":
        return {
          badge: "bg-slate-500/20 text-slate-400 border border-slate-500/30 shadow-sm ring-1 ring-slate-500/20",
          icon: <CheckCircle2 className="w-3 h-3" />,
          pulse: false
        };
      case "pending":
        return {
          badge: "bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-sm ring-1 ring-amber-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false
        };
      case "cancelled":
        return {
          badge: "bg-red-500/20 text-red-400 border border-red-500/30 shadow-sm ring-1 ring-red-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false
        };
      default:
        return {
          badge: "bg-slate-500/20 text-slate-400 border border-slate-500/30 shadow-sm ring-1 ring-slate-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false
        };
    }
  }, []);

  // Optimized helper functions with proper error handling
  const getChainName = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.name ?? 'Unknown Chain';
  }, [chainId]);

  const getChainLogo = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.logoUri ?? '';
  }, [chainId]);

  const formatSmartValue = useCallback((value: string | number, decimals: number, isRate: boolean = false): string => {
    if (!value || value === "0" || value === 0) return "0.00";
    
    try {
      const numValue = parseFloat(value.toString()) / Math.pow(10, decimals);
      
      // Handle extremely small values
      if (numValue === 0) return "0.00";
      
      // For very small values, show with appropriate precision
      if (numValue < 0.000001) {
        // Use scientific notation but make it user-friendly
        const scientific = numValue.toExponential(2);
        const [coefficient, exponent] = scientific.split('e');
        const exp = parseInt(exponent);
        
        if (isRate) {
          return `~${parseFloat(coefficient).toFixed(1)}e${exp}`;
        }
        return `<${0.000001.toFixed(6)}`;
      }
      
      // For small but meaningful values
      if (numValue < 0.01) {
        // Show up to 6 decimal places for precision
        return numValue.toFixed(6).replace(/\.?0+$/, '');
      }
      
      // For normal values
      if (numValue < 1) {
        return numValue.toFixed(4).replace(/\.?0+$/, '');
      }
      
      // For larger values
      return numValue.toFixed(2);
    } catch {
      return "0.00";
    }
  }, []);

  const formatDeposit = useCallback((): string => {
    if (!deposit || !decimals) return "0.00";
    return formatSmartValue(deposit.toString(), decimals, false);
  }, [deposit, decimals, formatSmartValue]);

  const formatRate = useCallback((): string => {
    if (!ratePerSecond || !decimals) return "~0";
    
    const formatted = formatSmartValue(ratePerSecond.toString(), decimals, true);
    
    // For rates, add context for very small values
    if (formatted.includes('e')) {
      return `${formatted}`;
    }
    
    if (formatted.startsWith('<')) {
      return `${formatted}`;
    }
    
    return formatted;
  }, [ratePerSecond, decimals, formatSmartValue]);

  const formatStreamedAmount = useCallback((): string => {
    if (!streamedPercentage || !deposit || !decimals) return "0.00";
    
    try {
      const totalValue = parseFloat(deposit.toString()) / Math.pow(10, decimals);
      const percentage = parseFloat(streamedPercentage);
      const streamedValue = (totalValue * percentage) / 100;
      
      return formatSmartValue(streamedValue * Math.pow(10, decimals), decimals, false);
    } catch {
      return "0.00";
    }
  }, [streamedPercentage, deposit, decimals, formatSmartValue]);

  const formatStreamedPercentage = useCallback((): number => {
    if (!streamedPercentage) return 0;
    
    if (streamedPercentage === "100.00") return 100;
    
    try {
      return Math.min(100, Math.max(0, parseFloat(streamedPercentage)));
    } catch {
      return 0;
    }
  }, [streamedPercentage]);

  // Memoized calculations with smart formatting
  const streamMetrics = useMemo((): StreamMetrics => {
    const totalValue = parseFloat(formatDeposit());
    const percentage = formatStreamedPercentage();
    const streamedValue = parseFloat(formatStreamedAmount());
    const remainingValue = Math.max(0, totalValue - streamedValue);
    
    return { totalValue, streamedValue, remainingValue };
  }, [formatDeposit, formatStreamedPercentage, formatStreamedAmount]);

  const statusConfig = useMemo(() => getStatusStyles(status), [status, getStatusStyles]);

  // Time display logic
  const getTimeDisplay = useCallback((): string => {
    const statusLower = status?.toLowerCase();
    
    if (statusLower === "completed" || statusLower === "ended") {
      return "Stream completed";
    }
    if (statusLower === "active") {
      // You can implement actual time remaining calculation here
      return "Active streaming";
    }
    if (statusLower === "streaming") {
      // You can implement actual time remaining calculation here
      return "Active streaming";
    }
    if (statusLower === "pending") {
      return "Ready to start";
    }
    return "Inactive";
  }, [status]);

  // Navigation handler with proper App Router usage
  const handleStreamClick = useCallback(() => {
    if (id) {
      router.push(`/dashboard/streams/${direction}/${id}?chainId=${chainId}`);
    }
  }, [router, direction, id]);

  // Get token info with error handling
  const tokenImageSrc = useMemo(() => {
    try {
      return getTokenInfo(tokenAddress, chainId) as string;
    } catch {
      return '/default-token.png'; // Fallback image
    }
  }, [tokenAddress, chainId]);

  const chainImageSrc = useMemo(() => {
    const src = getChainLogo();
    return src || '/default-chain.png'; // Fallback image
  }, [getChainLogo]);

  return (
    <Card
      onClick={handleStreamClick}
      className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 cursor-pointer group relative overflow-hidden hover:shadow-card"
    >
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/50 to-transparent pointer-events-none" />
      
      <CardHeader className="pb-4 relative">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            {/* Enhanced token display */}
            <div className="relative">
              <Image 
                src={tokenImageSrc}
                width={36} 
                height={36} 
                alt={`${tokenSymbol} logo`} 
                className="w-9 h-9 rounded-full ring-2 ring-white shadow-sm"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/default-token.png';
                }}
              />
              {/* Chain indicator */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full p-0.5 shadow-sm">
                <Image 
                  src={chainImageSrc}
                  width={16} 
                  height={16} 
                  alt={getChainName()} 
                  className="w-full h-full rounded-full"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/default-chain.png';
                  }}
                />
              </div>
            </div>
            
            <div>
              <CardTitle className="text-xl font-semibold text-foreground flex items-center gap-2">
                {tokenSymbol}
                {/* Direction indicator */}
                <div className={`p-1 rounded-md ${
                  direction === "incoming" 
                    ? "bg-green-500/20 text-green-400" 
                    : "bg-blue-500/20 text-blue-400"
                }`}>
                  <ArrowUpRight className={`w-3 h-3 ${
                    direction === "incoming" ? "rotate-225" : ""
                  }`} />
                </div>
              </CardTitle>
              <p className="text-sm text-muted-foreground font-medium">
                {direction === "incoming" ? "From" : "To"}: 
                <span className="font-mono ml-1">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </span>
              </p>
            </div>
          </div>
          
          {/* Enhanced status badge */}
          <Badge className={`${statusConfig.badge} px-3 py-1.5 text-xs font-medium rounded-full flex items-center gap-1.5 ${
            statusConfig.pulse ? 'animate-pulse' : ''
          }`}>
            {statusConfig.icon}
            {status.toLowerCase() === 'ended' ? 'COMPLETED' : status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5 relative">
        {/* Enhanced amount display with better hierarchy */}
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-foreground">
                {formatDeposit()}
              </p>
              <span className="text-lg font-medium text-muted-foreground">
                {tokenSymbol}
              </span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <span className="font-mono">{formatRate()}</span>
              <span>per second</span>
              {/* Add visual indicator for very small rates */}
              {(formatRate().includes('e') || formatRate().includes('<')) && (
                <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded text-xs font-medium">
                  micro
                </span>
              )}
            </div>
          </div>
          
          {/* Value breakdown for completed streams */}
          {(status?.toLowerCase() === "completed" || status?.toLowerCase() === "ended") && (
            <div className="text-right space-y-0.5">
              <p className="text-sm font-medium text-muted-foreground">
                Total Streamed
              </p>
              <p className="text-lg font-semibold text-green-400">
                {formatStreamedAmount()} {tokenSymbol}
              </p>
            </div>
          )}
        </div>

        {/* Enhanced progress section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">Progress</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {formatStreamedPercentage()}%
              </span>
              {(status?.toLowerCase() === "completed" || status?.toLowerCase() === "ended") && (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              )}
            </div>
          </div>
          
          {/* Enhanced progress bar */}
            <div className="relative">
                <Progress 
                value={formatStreamedPercentage()} 
                className="h-2.5 bg-muted/50 rounded-full overflow-hidden"
                />
            
            {/* Active streaming animation */}
            {status?.toLowerCase() === "active" && (
              <div className="absolute inset-0 h-2.5 bg-muted/50 rounded-full overflow-hidden">
                <div 
                  className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-primary/60 to-transparent animate-pulse rounded-full"
                  style={{
                    left: `${Math.max(0, formatStreamedPercentage() - 10)}%`,
                  }} 
                />
              </div>
            )}
          </div>
          
          {/* Progress details */}
          {status?.toLowerCase() === "active" && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Streamed: {formatStreamedAmount()} {tokenSymbol}</span>
              <span>Remaining: {streamMetrics.remainingValue > 0.01 ? streamMetrics.remainingValue.toFixed(2) : formatSmartValue(streamMetrics.remainingValue * Math.pow(10, decimals), decimals, false)} {tokenSymbol}</span>
            </div>
          )}
        </div>

        {/* Enhanced footer with better information hierarchy */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-muted/50 rounded-md">
              <Clock className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              {getTimeDisplay()}
            </span>
          </div>
          
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span className="font-medium">{getChainName()}</span>
          </div>
        </div>

        {/* Hover effect indicator */}
        <div className="absolute bottom-2 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
        </div>
        {/* </div> */}
      </CardContent>
    </Card>
  );
}