"use client";

import React, { useCallback, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, Clock, CheckCircle2, Play, TrendingUp, Eye, MoreHorizontal, ArrowDownLeft } from "lucide-react";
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
  gradient: string;
  accentBorder: string;
}

interface StreamMetrics {
  totalValue: number;
  streamedValue: number;
  remainingValue: number;
  estimatedTimeRemaining?: number;
}

export function StreamCardV3({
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
  stopTime,
  senderBalance,
  recipientBalance,
  timestamp
}: StreamApiData) {
  const router = useRouter();
  const { address: activeUserAddress } = useAccount();
  const [isHovered, setIsHovered] = useState(false);
  const [imageErrors, setImageErrors] = useState({ token: false, chain: false });

  // Memoized calculations for better performance
  const direction = useMemo(() => 
    activeUserAddress === sender ? "outgoing" : "incoming", 
    [activeUserAddress, sender]
  );

  const address = useMemo(() => 
    direction === "incoming" ? sender : recipient, 
    [direction, sender, recipient]
  );

  // Enhanced status styling with modern glassmorphism and gradients
  const getStatusStyles = useCallback((status: string): StatusConfig => {
    switch (status?.toLowerCase()) {
      case "active":
      case "streaming":
        return {
          badge: "bg-emerald-500/15 text-emerald-200 border border-emerald-400/25 shadow-lg shadow-emerald-500/10 backdrop-blur-md ring-1 ring-emerald-500/20",
          icon: <Play className="w-3 h-3 fill-current" />,
          pulse: true,
          gradient: "from-emerald-500/8 via-green-500/4 to-transparent",
          accentBorder: "border-emerald-500/15 hover:border-emerald-400/30 hover:shadow-emerald-500/20"
        };
      case "completed":
      case "ended":
        return {
          badge: "bg-blue-500/15 text-blue-200 border border-blue-400/25 shadow-lg shadow-blue-500/10 backdrop-blur-md ring-1 ring-blue-500/20",
          icon: <CheckCircle2 className="w-3 h-3" />,
          pulse: false,
          gradient: "from-blue-500/8 via-slate-500/4 to-transparent",
          accentBorder: "border-blue-500/15 hover:border-blue-400/30 hover:shadow-blue-500/20"
        };
      case "pending":
        return {
          badge: "bg-amber-500/15 text-amber-200 border border-amber-400/25 shadow-lg shadow-amber-500/10 backdrop-blur-md ring-1 ring-amber-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false,
          gradient: "from-amber-500/8 via-yellow-500/4 to-transparent",
          accentBorder: "border-amber-500/15 hover:border-amber-400/30 hover:shadow-amber-500/20"
        };
      case "cancelled":
        return {
          badge: "bg-red-500/15 text-red-200 border border-red-400/25 shadow-lg shadow-red-500/10 backdrop-blur-md ring-1 ring-red-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false,
          gradient: "from-red-500/8 via-rose-500/4 to-transparent",
          accentBorder: "border-red-500/15 hover:border-red-400/30 hover:shadow-red-500/20"
        };
      default:
        return {
          badge: "bg-slate-500/15 text-slate-300 border border-slate-400/25 shadow-lg shadow-slate-500/10 backdrop-blur-md ring-1 ring-slate-500/20",
          icon: <Clock className="w-3 h-3" />,
          pulse: false,
          gradient: "from-slate-500/8 via-gray-500/4 to-transparent",
          accentBorder: "border-slate-500/15 hover:border-slate-400/30 hover:shadow-slate-500/20"
        };
    }
  }, []);

  // Existing helper functions - optimized
  const getChainName = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.name ?? 'Unknown Chain';
  }, [chainId]);

  const getChainLogo = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === chainId)?.logoUri ?? '';
  }, [chainId]);

  // Enhanced smart value formatting with professional number display
  const formatSmartValue = useCallback((value: string | number, decimals: number, isRate: boolean = false): string => {
    if (!value || value === "0" || value === 0) return "0.00";
    
    try {
      const numValue = parseFloat(value.toString()) / Math.pow(10, decimals);
      
      if (numValue === 0) return "0.00";
      
      // For very small values
      if (numValue < 0.000001) {
        const scientific = numValue.toExponential(2);
        const [coefficient, exponent] = scientific.split('e');
        const exp = parseInt(exponent);
        
        if (isRate) {
          return `~${parseFloat(coefficient).toFixed(1)}e${exp}`;
        }
        return `<0.000001`;
      }
      
      // Professional number formatting with K/M notation
      if (numValue >= 1000000) return `${(numValue / 1000000).toFixed(2)}M`;
      if (numValue >= 1000) return `${(numValue / 1000).toFixed(2)}K`;
      if (numValue < 0.01) return numValue.toFixed(6).replace(/\.?0+$/, '');
      if (numValue < 1) return numValue.toFixed(4).replace(/\.?0+$/, '');
      
      return numValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } catch {
      return "0.00";
    }
  }, []);

  // Format rate for human readability - convert to per hour/day as needed
  const formatRateForHumans = useCallback((ratePerSecond: string, decimals: number): { value: string; unit: string; isMicro: boolean } => {
    if (!ratePerSecond || ratePerSecond === "0") return { value: "0", unit: "/sec", isMicro: false };
    
    try {
      const perSecond = parseFloat(ratePerSecond.toString()) / Math.pow(10, decimals);
      
      // Calculate different time units
      const perMinute = perSecond * 60;
      const perHour = perMinute * 60; 
      const perDay = perHour * 24;
      
      // Determine most readable format
      if (perDay >= 1000) {
        return { 
          value: `${(perDay / 1000).toFixed(1)}K`, 
          unit: "/day", 
          isMicro: false 
        };
      }
      if (perDay >= 1) {
        return { 
          value: perDay.toFixed(1), 
          unit: "/day", 
          isMicro: false 
        };
      }
      if (perHour >= 1) {
        return { 
          value: perHour.toFixed(2), 
          unit: "/hr", 
          isMicro: false 
        };
      }
      if (perMinute >= 0.1) {
        return { 
          value: perMinute.toFixed(3), 
          unit: "/min", 
          isMicro: false 
        };
      }
      
      // For very small rates, show scientific notation
      if (perSecond < 0.000001) {
        const scientific = perSecond.toExponential(2);
        const [coefficient, exponent] = scientific.split('e');
        return { 
          value: `${parseFloat(coefficient).toFixed(1)}e${exponent}`, 
          unit: "/sec", 
          isMicro: true 
        };
      }
      
      return { 
        value: perSecond.toFixed(6).replace(/\.?0+$/, ''), 
        unit: "/sec", 
        isMicro: perSecond < 0.001 
      };
    } catch {
      return { value: "0", unit: "/sec", isMicro: false };
    }
  }, []);

  // Enhanced time formatting based on stream status
  const getTimeContext = useCallback(() => {
    if (!startTime || !stopTime) return { primary: "Unknown", secondary: "" };
    
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(stopTime);
    const statusLower = status?.toLowerCase();
    
    const formatDuration = (ms: number): string => {
      const seconds = Math.floor(ms / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      
      if (days > 0) return `${days}d ${hours % 24}h`;
      if (hours > 0) return `${hours}h ${minutes % 60}m`;
      if (minutes > 0) return `${minutes}m`;
      return `${seconds}s`;
    };
    
    const formatRelative = (date: Date): string => {
      const diff = now.getTime() - date.getTime();
      const absDiff = Math.abs(diff);
      
      if (absDiff < 60000) return "just now";
      if (absDiff < 3600000) return `${Math.floor(absDiff / 60000)}m ago`;
      if (absDiff < 86400000) return `${Math.floor(absDiff / 3600000)}h ago`;
      return `${Math.floor(absDiff / 86400000)}d ago`;
    };
    
    switch(statusLower) {
      case 'active':
      case 'streaming':
        const remaining = end.getTime() - now.getTime();
        if (remaining > 0) {
          return {
            primary: `${formatDuration(remaining)} left`,
            secondary: `Started ${formatRelative(start)}`
          };
        }
        return {
          primary: "Active",
          secondary: `Started ${formatRelative(start)}`
        };
      
      case 'ended':
      case 'completed':
        const duration = end.getTime() - start.getTime();
        return {
          primary: 'Completed',
          secondary: `Ran for ${formatDuration(duration)}`
        };
      
      case 'pending':
        const startsIn = start.getTime() - now.getTime();
        const totalDuration = end.getTime() - start.getTime();
        
        if (startsIn > 0) {
          return {
            primary: `Starts in ${formatDuration(startsIn)}`,
            secondary: `Duration: ${formatDuration(totalDuration)}`
          };
        }
        return {
          primary: 'Ready to start',
          secondary: `Duration: ${formatDuration(totalDuration)}`
        };
      
      case 'cancelled':
        return {
          primary: 'Cancelled',
          secondary: `${formatRelative(start)}`
        };
      
      default:
        return {
          primary: 'Unknown',
          secondary: ''
        };
    }
  }, [status, startTime, stopTime]);

  // Get balance context based on user role
  const getBalanceContext = useCallback(() => {
    if (!senderBalance && !recipientBalance) return null;
    
    const isOutgoing = direction === "outgoing";
    
    if (isOutgoing && senderBalance) {
      const balance = formatSmartValue(senderBalance.toString(), decimals, false);
      return {
        label: 'Available',
        value: balance,
        context: 'sender-balance'
      };
    } else if (!isOutgoing && recipientBalance) {
      const balance = formatSmartValue(recipientBalance.toString(), decimals, false);
      return {
        label: 'Claimable',
        value: balance,
        context: 'recipient-balance'
      };
    }
    
    return null;
  }, [direction, senderBalance, recipientBalance, decimals, formatSmartValue]);

  // Keep existing format functions but enhance them
  const formatDeposit = useCallback((): string => {
    if (!deposit || !decimals) return "0.00";
    return formatSmartValue(deposit.toString(), decimals, false);
  }, [deposit, decimals, formatSmartValue]);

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

  // Enhanced stream metrics with balance context and time estimation
  const streamMetrics = useMemo((): StreamMetrics => {
    const totalValue = parseFloat(formatDeposit().replace(/[,$KM]/g, ''));
    const percentage = formatStreamedPercentage();
    const streamedValue = parseFloat(formatStreamedAmount().replace(/[,$KM]/g, ''));
    const remainingValue = Math.max(0, totalValue - streamedValue);
    
    // Calculate estimated time remaining for active streams
    let estimatedTimeRemaining;
    if (status?.toLowerCase() === "active" && ratePerSecond && remainingValue > 0) {
      const ratePerSecondFormatted = parseFloat(ratePerSecond.toString()) / Math.pow(10, decimals);
      if (ratePerSecondFormatted > 0) {
        estimatedTimeRemaining = Math.ceil(remainingValue / ratePerSecondFormatted);
      }
    }
    
    return { totalValue, streamedValue, remainingValue, estimatedTimeRemaining };
  }, [formatDeposit, formatStreamedPercentage, formatStreamedAmount, status, ratePerSecond, decimals]);

  const statusConfig = useMemo(() => getStatusStyles(status), [status, getStatusStyles]);
  const timeContext = useMemo(() => getTimeContext(), [getTimeContext]);
  const balanceContext = useMemo(() => getBalanceContext(), [getBalanceContext]);
  const rateInfo = useMemo(() => formatRateForHumans(ratePerSecond?.toString() || "0", decimals), [ratePerSecond, decimals, formatRateForHumans]);

  // Enhanced time display with professional formatting
  const getTimeDisplay = useCallback((): string => {
    return timeContext.primary;
  }, [timeContext]);

  // Navigation handler
  const handleStreamClick = useCallback(() => {
    if (id) {
      router.push(`/dashboard/streams/${direction}/${id}?chainId=${chainId}`);
    }
  }, [router, direction, id, chainId]);

  // Quick action handler
  const handleQuickAction = useCallback((e: React.MouseEvent, action: string) => {
    e.stopPropagation();
    // Handle quick actions like view details, pause, etc.
  }, []);

  // Get token and chain images with error handling
  const tokenImageSrc = useMemo(() => {
    try {
      return getTokenInfo(tokenAddress, chainId) as string;
    } catch {
      return '/default-token.png';
    }
  }, [tokenAddress, chainId]);

  const chainImageSrc = useMemo(() => {
    const src = getChainLogo();
    return src || '/default-chain.png';
  }, [getChainLogo]);

  const DirectionIcon = direction === "incoming" ? ArrowDownLeft : ArrowUpRight;

  return (
    <Card
      onClick={handleStreamClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative overflow-hidden transition-all duration-500 ease-out cursor-pointer group
        ${isHovered ? 'scale-[1.02] shadow-2xl shadow-black/20' : 'hover:scale-[1.01]'}
        bg-card/60 backdrop-blur-xl border-border/40 hover:bg-card/80
        ${statusConfig.accentBorder}
        hover:shadow-xl
      `}
    >
      {/* Dynamic gradient background overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${statusConfig.gradient} transition-opacity duration-500`} />
      
      {/* Animated top border for active streams */}
      {(status?.toLowerCase() === "active" || status?.toLowerCase() === "streaming") && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-60">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-pulse" />
        </div>
      )}

      <CardHeader className="pb-4 relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            {/* Enhanced token display with modern styling */}
            <div className="relative group/token">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl">
                {!imageErrors.token ? (
                  <Image 
                    src={tokenImageSrc}
                    width={32} 
                    height={32} 
                    alt={`${tokenSymbol} logo`} 
                    className="w-8 h-8 rounded-xl"
                    onError={() => setImageErrors(prev => ({ ...prev, token: true }))}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                    {tokenSymbol?.[0] || '?'}
                  </div>
                )}
              </div>
              
              {/* Direction indicator with smooth animations */}
              <div className={`
                absolute -top-1 -right-1 p-1.5 rounded-full shadow-lg backdrop-blur-sm transition-all duration-300 border border-white/20
                ${direction === "incoming" 
                  ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white" 
                  : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white"
                }
                ${isHovered ? 'scale-110 rotate-12' : ''}
              `}>
                <DirectionIcon className="w-3 h-3" />
              </div>
              
              {/* Chain indicator */}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white/90 backdrop-blur-sm rounded-full p-1 shadow-lg border border-white/20">
                {!imageErrors.chain ? (
                  <Image 
                    src={chainImageSrc}
                    width={16} 
                    height={16} 
                    alt={getChainName()} 
                    className="w-full h-full rounded-full"
                    onError={() => setImageErrors(prev => ({ ...prev, chain: true }))}
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-400 to-slate-600" />
                )}
              </div>
            </div>
            
            {/* Stream info with enhanced typography and rate display */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <CardTitle className="text-2xl font-bold text-foreground tracking-tight">
                  {formatDeposit()}
                </CardTitle>
                <span className="text-xl font-semibold text-muted-foreground/80">
                  {tokenSymbol}
                </span>
                {/* Enhanced rate indicator with human-readable format */}
                <div className="flex items-center gap-1.5 px-3 py-1 bg-muted/30 backdrop-blur-sm rounded-full border border-border/50">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span className="text-xs font-medium text-muted-foreground">
                    {rateInfo.value}{rateInfo.unit}
                  </span>
                  {/* Micro rate indicator */}
                  {rateInfo.isMicro && (
                    <span className="px-1.5 py-0.5 bg-amber-400/20 text-amber-300 rounded text-xs font-medium">
                      μ
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="font-medium">
                  {direction === "incoming" ? "From" : "To"}:
                </span>
                <code className="bg-muted/30 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-mono border border-border/30">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </code>
                {/* Show balance context if available */}
                {balanceContext && (
                  <>
                    <span className="text-xs">•</span>
                    <span className="text-xs font-medium">
                      {balanceContext.label}: {balanceContext.value} {tokenSymbol}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {/* Enhanced status badge with hover actions */}
          <div className="flex items-center gap-2">
            <Badge className={`
              ${statusConfig.badge} px-4 py-2 text-xs font-semibold rounded-full flex items-center gap-2 transition-all duration-300
              ${statusConfig.pulse ? 'animate-pulse' : ''}
              ${isHovered ? 'scale-105' : ''}
            `}>
              {statusConfig.icon}
              {status.toLowerCase() === 'ended' ? 'COMPLETED' : status.toUpperCase()}
            </Badge>
            
            {/* Quick actions - visible on hover */}
            <button
              onClick={(e) => handleQuickAction(e, 'menu')}
              className="p-2 rounded-full hover:bg-muted/50 backdrop-blur-sm transition-all duration-200 opacity-0 group-hover:opacity-100 border border-transparent hover:border-border/50"
            >
              <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6 relative z-10">
        {/* Enhanced progress section with modern styling */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-muted-foreground">Progress</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground tabular-nums">
                {formatStreamedPercentage().toFixed(1)}%
              </span>
              {(status?.toLowerCase() === "completed" || status?.toLowerCase() === "ended") && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
            </div>
          </div>
          
          {/* Enhanced progress bar with glassmorphism */}
          <div className="relative">
            <div className="h-3 bg-muted/20 backdrop-blur-sm rounded-full overflow-hidden border border-border/30">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                style={{ width: `${Math.min(100, formatStreamedPercentage())}%` }}
              >
                {/* Active streaming shimmer effect */}
                {(status?.toLowerCase() === "active" || status?.toLowerCase() === "streaming") && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-pulse" />
                )}
              </div>
            </div>
          </div>

          {/* Value breakdown with enhanced layout */}
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground font-medium">Streamed</p>
              <p className="font-bold text-emerald-400 text-base tabular-nums">
                {formatStreamedAmount()} <span className="text-sm font-medium">{tokenSymbol}</span>
              </p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-muted-foreground font-medium">Remaining</p>
              <div className="space-y-0.5">
                <p className="font-bold text-foreground text-base tabular-nums">
                  {streamMetrics.remainingValue > 0.01 
                    ? streamMetrics.remainingValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : formatSmartValue(streamMetrics.remainingValue * Math.pow(10, decimals), decimals, false)
                  } <span className="text-sm font-medium">{tokenSymbol}</span>
                </p>
                {streamMetrics.estimatedTimeRemaining && streamMetrics.estimatedTimeRemaining > 0 && (
                  <p className="text-xs text-muted-foreground font-medium">
                    {getTimeDisplay()}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced footer with comprehensive time context */}
        <div className="flex items-center justify-between pt-4 border-t border-border/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-muted/20 backdrop-blur-sm rounded-lg border border-border/30">
              <Clock className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-foreground">
                {timeContext.primary}
              </span>
              {timeContext.secondary && (
                <p className="text-xs text-muted-foreground">
                  {timeContext.secondary}
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-right">
            <div className="text-xs text-muted-foreground">
              <p className="font-medium">{getChainName()}</p>
              {streamMetrics.estimatedTimeRemaining && status?.toLowerCase() === "active" && (
                <p className="text-emerald-400">
                  ~{Math.floor(streamMetrics.estimatedTimeRemaining / 3600)}h remaining
                </p>
              )}
            </div>
            
            {/* Quick view button */}
            <button
              onClick={(e) => handleQuickAction(e, 'view')}
              className="p-2 rounded-full hover:bg-muted/30 backdrop-blur-sm transition-all duration-200 opacity-0 group-hover:opacity-100 border border-transparent hover:border-border/30"
            >
              <Eye className="w-4 h-4 text-muted-foreground" />
            </button>
            
            {/* Navigate indicator */}
            <ArrowUpRight className="w-4 h-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </CardContent>

      {/* Subtle border animation for active streams */}
      {(status?.toLowerCase() === "active" || status?.toLowerCase() === "streaming") && (
        <div className="absolute inset-0 rounded-lg border border-emerald-500/10 animate-pulse pointer-events-none" />
      )}
    </Card>
  );
}