"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Clock, Wallet, ArrowUpRightFromCircleIcon, ArrowUpRight, LucideNetwork } from "lucide-react";
import { useRouter } from "next/navigation";
import {StreamApiData} from "@/helpers/stream"
import { useAccount } from "wagmi";
import { BigNumber } from "@ethersproject/bignumber";
import { useCallback } from "react";
import Image from "next/image"
import {getTokenInfo} from '@/helpers/tokens';
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";

interface StreamCardProps {
  id?: string;
  direction: "incoming" | "outgoing";
  tokenName: string;
  amount: string;
  recipient?: string;
  sender?: string;
  progress: number;
  timeRemaining: string;
  rate: string;
  chainIcon?: string;
  status: "active" | "completed" | "paused";
  chainName?: string;
}

export function StreamCard({
  id,
  //direction,
  tokenSymbol,
  tokenAddress,
  deposit,
  recipient,
  sender,
  streamedPercentage,
  //timeRemaining,
  ratePerSecond,
  status,
  chainId,
  decimals,
  startTime,
  stopTime
}: StreamApiData) {

  const router = useRouter()
  const {address: activeUserAddress} = useAccount()

  const getEnhancedStatusColor = (status: string) => {
    switch (status) {
      case "active": 
        return "bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm shadow-emerald-100";
      
      case "ended": 
        return "bg-slate-50 text-slate-700 border border-slate-200 shadow-sm shadow-slate-100";
      
      case "pending": 
        return "bg-amber-50 text-amber-700 border border-amber-200 shadow-sm shadow-amber-100";
      
      case "cancelled": 
        return "bg-red-50 text-red-700 border border-red-200 shadow-sm shadow-red-100";
      
      case "paused":
        return "bg-orange-50 text-orange-700 border border-orange-200 shadow-sm shadow-orange-100";
        
      default: 
        return "bg-gray-50 text-gray-700 border border-gray-200 shadow-sm shadow-gray-100";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": 
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 ring-1 ring-emerald-500/10";
      
      case "ended": 
        return "bg-slate-500/10 text-slate-600 border-slate-500/20 ring-1 ring-slate-500/10";
      
      case "pending": 
        return "bg-amber-500/10 text-amber-600 border-amber-500/20 ring-1 ring-amber-500/10";
      
      case "cancelled": 
        return "bg-red-500/10 text-red-600 border-red-500/20 ring-1 ring-red-500/10";
      
      case "paused":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20 ring-1 ring-orange-500/10";
        
      default: 
        return "bg-gray-500/10 text-gray-600 border-gray-500/20 ring-1 ring-gray-500/10";
    }
  };

  const getStatusColorWithTheme = (status: string, isDark: boolean = false) => {
    if (isDark) {
      switch (status) {
        case "active": 
          return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 ring-1 ring-emerald-500/20";
        
        case "ended": 
          return "bg-slate-500/20 text-slate-400 border-slate-500/30 ring-1 ring-slate-500/20";
        
        case "pending": 
          return "bg-amber-500/20 text-amber-400 border-amber-500/30 ring-1 ring-amber-500/20";
        
        case "cancelled": 
          return "bg-red-500/20 text-red-400 border-red-500/30 ring-1 ring-red-500/20";
          
        default: 
          return "bg-gray-500/20 text-gray-400 border-gray-500/30 ring-1 ring-gray-500/20";
      }
    }

    return getStatusColor(status);
  };

  const getChainName = useCallback(() =>{
    return SUPPORTED_CHAINS.find((chain) => chain.id == chainId)?.name as string;
  },[])

  const getChainLogo = useCallback(() =>{
      return SUPPORTED_CHAINS.find((chain) => chain.id == chainId)?.logoUri as string;
  },[])

  const formatDeposit = useCallback((): string | number =>{
    if(!deposit) return 0;

    const value = parseFloat(deposit.toString()) > 0 ? parseFloat(deposit.toString()) / Math.pow(10, decimals) : 0;
    return parseFloat(value.toString()).toFixed(2)
  },[])

  const formatRate = useCallback((): number | string =>{
    if(!ratePerSecond) return 0;
    const value = parseFloat(ratePerSecond.toString()) > 0 ? parseFloat(ratePerSecond.toString()) / Math.pow(10, decimals) : 0
    return parseFloat(value.toString()).toPrecision(4)
  },[])

  const calculateTimeRemaining = useCallback(() =>{
    const startDate = new Date(startTime)
    const endDate = new Date(stopTime)

    const diffInMilliseconds = Math.abs(endDate.getTime() - startDate.getTime())

    const diffInSeconds = diffInMilliseconds / 1000;
    const diffInMinutes = diffInSeconds / 60;
    const diffInHours = diffInMinutes / 60;
    const diffInDays = diffInHours / 24;

    return diffInHours;
  },[])

  const formatStreamedPercentage = useCallback((): number =>{
      if(!streamedPercentage) return 0;

      if(streamedPercentage == "100.00"){ return 100 }

      const value = parseFloat(streamedPercentage);

      return value;
  },[])

  const handleStreamClick = () => {
    router.push(`/dashboard/streams/${direction}/${id}`);
  };

  const direction = activeUserAddress == sender ? "outgoing" : "incoming"

  const address = direction === "incoming" ? sender : recipient;

  return (
    <Card
      onClick={handleStreamClick} 
      className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-card group cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground flex flex-row justify-start gap-2 items-center">
              <Image src={getTokenInfo(tokenAddress, chainId) as string} width={30} height={30} alt="logo" className="w-6 h-6 rounded-full"/>
              {tokenSymbol}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {direction === "incoming" ? "From" : "To"}: {address?.slice(0, 6)}...{address?.slice(-4)}
            </p>
          </div>
          {/* <Badge 
            variant="secondary" 
            className={`${getStatusColor(status.toLowerCase())} text-white px-2 py-1 text-xs`}
          >
            {status.toUpperCase()}
          </Badge> */}
          <Badge 
            variant="secondary" 
            className={`${getStatusColorWithTheme(status.toLowerCase(), true)} px-2 py-1 text-xs`}
          >
            {status.toLowerCase() === "ended" ? "COMPLETED" : status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Amount and Rate */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-bold text-foreground">{formatDeposit()}</p>
            <p className="text-sm text-muted-foreground">{formatRate()} per second</p>
          </div>
          <div className={`p-2 rounded-lg ${direction === "incoming" ? "bg-crypto-cyan/20" : "bg-crypto-orange/20"}`}>
            <ArrowUpRight className={`w-5 h-5 ${direction === "incoming" ? "text-crypto-cyan" : "text-crypto-orange"} ${direction === "incoming" ? "rotate-225" : ""}`} />
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="text-foreground">{formatStreamedPercentage()}%</span>
          </div>
          <Progress 
            value={formatStreamedPercentage()} 
            className="h-2 bg-muted/50"
          />
          
          {/* Stream flow animation */}
          {status === "active" && (
            <div className="relative h-1 bg-muted/20 rounded-full overflow-hidden">
              <div className="absolute inset-y-0 w-4 bg-gradient-primary animate-stream-flow rounded-full"></div>
            </div>
          )}
        </div>

        {/* Time and Details */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            {/* <span>{`${calculateTimeRemaining} ${status === "completed" ? "":"remaining"}`}</span> */}
            <span>
              {
                status.toLowerCase() == "ended" ? "Completed":"30 Mins Remaining"
              }
              </span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            {/* <LucideNetwork className="w-4 h-4" /> */}
            <Image src={getChainLogo() ?? null} width={25} height={25} alt="logo" className="w-4 h-4 rounded-full"/>
            <span>{getChainName()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}