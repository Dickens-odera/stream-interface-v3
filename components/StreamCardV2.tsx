"use client";

import React, { useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, Clock, CheckCircle2, Play, Pause, AlertCircle, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAccount } from "wagmi";
import { StreamApiData } from "@/helpers/stream";
import { getTokenInfo } from '@/helpers/tokens';
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import { cn } from "@/lib/utils";

// Enhanced type definitions
interface StatusConfig {
  badge: string;
  icon: React.ReactNode;
  pulse: boolean;
  cardStyle: string;
}

interface StreamMetrics {
  totalValue: number;
  streamedValue: number;
  remainingValue: number;
  formattedTotal: string;
  formattedStreamed: string;
  formattedRemaining: string;
}

interface TimeContext {
  primary: string;
  secondary?: string;
  urgency?: 'low' | 'medium' | 'high';
}

export function StreamCardV2({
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

  // Enhanced direction logic with better semantics
  const direction = useMemo(() => 
    activeUserAddress === sender ? "outgoing" : "incoming", 
    [activeUserAddress, sender]
  );

  const counterpartyAddress = useMemo(() => 
    direction === "incoming" ? sender : recipient, 
    [direction, sender, recipient]
  );

  // Enhanced status configuration with more visual distinction
  const getStatusConfig = useCallback((status: string): StatusConfig => {
    const statusLower = status?.toLowerCase();
    
    switch (statusLower) {
      case "active":
      case "streaming":
        return {
          badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5",
          icon: <div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /><Play className="w-3 h-3" /></div>,
          pulse: true,
          cardStyle: "border-emerald-500/20 shadow-emerald-500/5"
        };
      case "completed":
      case "ended":
        return {
          badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
          icon: <CheckCircle2 className="w-3 h-3" />,
          pulse: false,
          cardStyle: "border-blue-500/10"
        };
      case "pending":
        return {
          badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false,
          cardStyle: "border-amber-500/10"
        };
      case "cancelled":
        return {
          badge: "bg-red-500/10 text-red-400 border-red-500/20",
          icon: <AlertCircle className="w-3 h-3" />,
          pulse: false,
          cardStyle: "border-red-500/10"
        };
      default:
        return {
          badge: "bg-slate-500/10 text-slate-400 border-slate-500/20",
          icon: <Pause className="w-3 h-3" />,
          pulse: false,
          cardStyle: "border-slate-500/10"
        };
    }
  }, []);

  // Enhanced chain information
  const chainInfo = useMemo(() => ({
    name: SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.name ?? 'Unknown',
    logo: SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.logoUri ?? ''
  }), [chainId]);

  // Improved value formatting with better micro-value handling
  const formatValue = useCallback((value: string | number, targetDecimals: number): {
    display: string;
    isMicro: boolean;
    scientific?: string;
  } => {
    if (!value || value === "0" || value === 0) {
      return { display: "0.00", isMicro: false };
    }
    
    try {
      const numValue = parseFloat(value.toString()) / Math.pow(10, targetDecimals);
      
      if (numValue === 0) {
        return { display: "0.00", isMicro: false };
      }
      
      // Handle micro values more elegantly
      if (numValue < 0.000001) {
        const scientific = numValue.toExponential(2);
        return {
          display: `~${parseFloat(scientific.split('e')[0]).toFixed(1)}e${scientific.split('e')[1]}`,
          isMicro: true,
          scientific
        };
      }
      
      if (numValue < 0.01) {
        const fixed = numValue.toFixed(6).replace(/\.?0+$/, '');
        return {
          display: fixed,
          isMicro: true
        };
      }
      
      if (numValue < 1) {
        return {
          display: numValue.toFixed(4).replace(/\.?0+$/, ''),
          isMicro: false
        };
      }
      
      // For larger values, add thousand separators
      return {
        display: numValue.toLocaleString(undefined, { 
          minimumFractionDigits: 2, 
          maximumFractionDigits: 2 
        }),
        isMicro: false
      };
    } catch {
      return { display: "0.00", isMicro: false };
    }
  }, []);

  // Enhanced stream metrics with better calculations
  const streamMetrics = useMemo((): StreamMetrics => {
    const depositFormatted = formatValue(deposit?.toString() || "0", decimals);
    const totalValue = parseFloat(depositFormatted.display.replace(/,/g, ''));
    
    const percentage = Math.min(100, Math.max(0, parseFloat(streamedPercentage || "0")));
    const streamedValue = (totalValue * percentage) / 100;
    const remainingValue = Math.max(0, totalValue - streamedValue);
    
    const streamedFormatted = formatValue((streamedValue * Math.pow(10, decimals)).toString(), decimals);
    const remainingFormatted = formatValue((remainingValue * Math.pow(10, decimals)).toString(), decimals);
    
    return {
      totalValue,
      streamedValue,
      remainingValue,
      formattedTotal: depositFormatted.display,
      formattedStreamed: streamedFormatted.display,
      formattedRemaining: remainingFormatted.display
    };
  }, [deposit, decimals, streamedPercentage, formatValue]);

  // Enhanced rate display with multiple time contexts
  const rateDisplay = useMemo(() => {
    if (!ratePerSecond || !decimals) return { perSecond: "0", perHour: "0", perDay: "0" };
    
    const perSecondFormatted = formatValue(ratePerSecond.toString(), decimals);
    const perSecondNum = parseFloat(ratePerSecond.toString()) / Math.pow(10, decimals);
    
    const perHour = perSecondNum * 3600;
    const perDay = perSecondNum * 86400;
    
    return {
      perSecond: perSecondFormatted.display,
      perHour: formatValue((perHour * Math.pow(10, decimals)).toString(), decimals).display,
      perDay: formatValue((perDay * Math.pow(10, decimals)).toString(), decimals).display,
      isMicro: perSecondFormatted.isMicro
    };
  }, [ratePerSecond, decimals, formatValue]);

  // Enhanced time context
  const timeContext = useMemo((): TimeContext => {
    const statusLower = status?.toLowerCase();
    const now = new Date();
    const start = new Date(startTime);
    const stop = new Date(stopTime);
    
    switch (statusLower) {
      case "active":
      case "streaming":
        const remaining = stop.getTime() - now.getTime();
        if (remaining > 0) {
          const hours = Math.floor(remaining / (1000 * 60 * 60));
          const days = Math.floor(hours / 24);
          
          if (days > 1) {
            return { primary: `${days}d remaining`, urgency: 'low' };
          } else if (hours > 1) {
            return { primary: `${hours}h remaining`, urgency: hours < 6 ? 'medium' : 'low' };
          } else {
            const minutes = Math.floor(remaining / (1000 * 60));
            return { primary: `${minutes}m remaining`, urgency: 'high' };
          }
        }
        return { primary: "Ending soon", urgency: 'high' };
        
      case "completed":
      case "ended":
        const duration = stop.getTime() - start.getTime();
        const durationHours = Math.floor(duration / (1000 * 60 * 60));
        const durationDays = Math.floor(durationHours / 24);
        
        if (durationDays > 1) {
          return { primary: "Completed", secondary: `${durationDays}d duration` };
        }
        return { primary: "Completed", secondary: `${durationHours}h duration` };
        
      case "pending":
        const timeToStart = start.getTime() - now.getTime();
        if (timeToStart > 0) {
          const hoursToStart = Math.floor(timeToStart / (1000 * 60 * 60));
          const daysToStart = Math.floor(hoursToStart / 24);
          
          if (daysToStart > 0) {
            return { primary: `Starts in ${daysToStart}d` };
          }
          return { primary: `Starts in ${hoursToStart}h` };
        }
        return { primary: "Ready to start" };
        
      default:
        return { primary: "Inactive" };
    }
  }, [status, startTime, stopTime]);

  const statusConfig = useMemo(() => getStatusConfig(status), [status, getStatusConfig]);
  const progressValue = useMemo(() => 
    Math.min(100, Math.max(0, parseFloat(streamedPercentage || "0"))), 
    [streamedPercentage]
  );

  // Enhanced click handler
  const handleStreamClick = useCallback(() => {
    if (id) {
      router.push(`/dashboard/streams/${direction}/${id}?chainId=${chainId}`);
    }
  }, [router, direction, id, chainId]);

  // Token and chain image sources with better fallbacks
  const tokenImageSrc = useMemo(() => {
    try {
      return getTokenInfo(tokenAddress, chainId) as string;
    } catch {
      return `/tokens/${tokenSymbol?.toLowerCase()}.png`;
    }
  }, [tokenAddress, chainId, tokenSymbol]);

  return (
    <Card
      onClick={handleStreamClick}
      className={cn(
        "relative overflow-hidden cursor-pointer group transition-all duration-300",
        "bg-card/40 backdrop-blur-sm border hover:shadow-lg hover:shadow-black/5",
        "hover:scale-[1.02] hover:-translate-y-1",
        statusConfig.cardStyle
      )}
    >
      {/* Enhanced gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/30 to-transparent pointer-events-none" />
      
      {/* Status indicator line */}
      {status?.toLowerCase() === "active" && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse" />
      )}
      
      <CardHeader className="pb-3 relative">
        <div className="flex items-start justify-between">
          {/* Enhanced token section */}
          <div className="flex items-start gap-3">
            <div className="relative group-hover:scale-110 transition-transform duration-300">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-background to-muted p-0.5">
                <Image 
                  src={tokenImageSrc}
                  width={44} 
                  height={44} 
                  alt={`${tokenSymbol} logo`} 
                  className="w-full h-full rounded-lg object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/default-token.png';
                  }}
                />
              </div>
              
              {/* Chain indicator with better positioning */}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-background rounded-full p-1 border-2 border-background shadow-lg">
                <Image 
                  src={chainInfo.logo}
                  width={16} 
                  height={16} 
                  alt={chainInfo.name} 
                  className="w-full h-full rounded-full"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = '/default-chain.png';
                  }}
                />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              {/* Enhanced header with better hierarchy */}
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-foreground">{tokenSymbol}</h3>
                
                {/* Direction indicator with better styling */}
                <div className={cn(
                  "flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium",
                  direction === "incoming" 
                    ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                    : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                )}>
                  <TrendingUp className={cn("w-3 h-3", direction === "incoming" ? "rotate-0" : "rotate-180")} />
                  {direction === "incoming" ? "IN" : "OUT"}
                </div>
              </div>
              
              {/* Counterparty address with better formatting */}
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <span className="text-xs">{direction === "incoming" ? "From" : "To"}:</span>
                <code className="px-1.5 py-0.5 bg-muted/50 rounded text-xs font-mono">
                  {counterpartyAddress?.slice(0, 6)}...{counterpartyAddress?.slice(-4)}
                </code>
              </div>
            </div>
          </div>
          
          {/* Enhanced status badge */}
          <Badge className={cn(
            "px-3 py-1.5 text-xs font-medium rounded-full border shadow-sm",
            "flex items-center gap-2 transition-all duration-200",
            statusConfig.badge
          )}>
            {statusConfig.icon}
            <span>{status.toLowerCase() === 'ended' ? 'COMPLETED' : status.toUpperCase()}</span>
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 relative">
        {/* Enhanced amount display with better visual hierarchy */}
        <div className="space-y-2">
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-foreground leading-none">
              {streamMetrics.formattedTotal}
            </span>
            <span className="text-lg font-semibold text-muted-foreground mb-0.5">
              {tokenSymbol}
            </span>
          </div>
          
          {/* Enhanced rate display with multiple contexts */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Rate:</span>
              <code className="px-2 py-1 bg-muted/30 rounded text-xs font-mono">
                {rateDisplay.perSecond}/sec
              </code>
              {rateDisplay.isMicro && (
                <Badge variant="outline" className="text-xs py-0 px-2 bg-amber-500/10 text-amber-400 border-amber-500/20">
                  micro
                </Badge>
              )}
            </div>
            
            {/* Contextual rate information */}
            <div className="text-xs text-muted-foreground">
              ≈ {rateDisplay.perHour}/hour • {rateDisplay.perDay}/day
            </div>
          </div>
        </div>

        {/* Enhanced progress section with better visualization */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-muted-foreground">Stream Progress</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {progressValue.toFixed(1)}%
              </span>
              {status?.toLowerCase() === "completed" || status?.toLowerCase() === "ended" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : null}
            </div>
          </div>
          
          {/* Enhanced progress bar with better animations */}
          <div className="relative">
            <Progress 
              value={progressValue} 
              className="h-3 bg-muted/30 rounded-full overflow-hidden"
            />
            
            {/* Active streaming shimmer effect */}
            {status?.toLowerCase() === "active" && (
              <div className="absolute inset-0 h-3 overflow-hidden rounded-full">
                <div 
                  className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"
                  style={{
                    left: `${Math.max(0, progressValue - 5)}%`,
                    animation: 'shimmer 2s infinite'
                  }}
                />
              </div>
            )}
          </div>
          
          {/* Enhanced progress details */}
          {(status?.toLowerCase() === "active" || status?.toLowerCase() === "streaming") && (
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-0.5">
                <div className="text-muted-foreground">Streamed</div>
                <div className="font-mono font-medium">
                  {streamMetrics.formattedStreamed} {tokenSymbol}
                </div>
              </div>
              <div className="space-y-0.5">
                <div className="text-muted-foreground">Remaining</div>
                <div className="font-mono font-medium">
                  {streamMetrics.formattedRemaining} {tokenSymbol}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced footer with better information hierarchy */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className={cn(
              "p-1.5 rounded-md transition-colors duration-200",
              timeContext.urgency === 'high' ? "bg-red-500/10 text-red-400" :
              timeContext.urgency === 'medium' ? "bg-amber-500/10 text-amber-400" :
              "bg-muted/50 text-muted-foreground"
            )}>
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-foreground">
                {timeContext.primary}
              </div>
              {timeContext.secondary && (
                <div className="text-xs text-muted-foreground">
                  {timeContext.secondary}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span className="font-medium">{chainInfo.name}</span>
            {id && (
              <Badge variant="outline" className="text-xs font-mono">
                #{id}
              </Badge>
            )}
          </div>
        </div>

        {/* Enhanced hover indicator */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-1 group-hover:translate-x-0">
          <div className="p-1 bg-primary/10 rounded-full">
            <ArrowUpRight className="w-4 h-4 text-primary" />
          </div>
        </div>
      </CardContent>
      
      {/* Add required keyframes for shimmer animation */}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </Card>
  );
}