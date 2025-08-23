'use client';

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  ArrowLeft, 
  ExternalLink, 
  Play, 
  Pause, 
  Square, 
  Clock,
  DollarSign,
  TrendingUp,
  Activity,
  Users,
  BarChart3,
  Copy,
  Info,
  Filter
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import WithdrawTerminal from "@/components/WithdrawTerminal";
import { useActiveStreamContract, useContract, useActiveStreamContractByChainId, useGetContractByChainId } from "@/hooks/useActiveStreamContract"
import erc20ABI from "@/lib/constants/abis/erc20";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import { Zero } from "@ethersproject/constants";
import useGetSingleStreamDataFromSubgraph from "@/hooks/stream/useGetSingleStreamData"
import { BigNumber } from "@ethersproject/bignumber";
import { useAccount, useChainId } from "wagmi";
import {StreamInfoData, OnchainStreamInfoData, getStreamStatus} from "@/helpers/stream"
import type { Stream } from "@/helpers/stream";
import { StreamStatus } from "@/helpers/stream"
import Image from "next/image"
import Link from "next/link"
import {
  formatTokenAmount,
  formatStreamRate,
  formatDateTime,
  formatDuration,
  formatTimeRemaining,
  formatPercentage,
  formatAddress,
  formatStreamStatus,
  formatGas
} from "@/utils/formatters";
import { useGetStreamChain } from "@/hooks/useGetStreamChain";
import { useToast } from "@/hooks/use-toast";

export function StreamDetails() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const connectedChainId = useChainId()
  const {isConnected, address: userAddress} = useAccount()
  
  const streamId = params.id as string;
  const chainId = searchParams.get('chainId');

  const [activeStreamContract, activeStreamContractAbi ]  = useActiveStreamContractByChainId(parseInt(chainId as string))
  const streamContractReadInterface : Contract = useGetContractByChainId(false, activeStreamContractAbi, parseInt(chainId as string), activeStreamContract);
  const streamInfoFromSubgraph: Stream = useGetSingleStreamDataFromSubgraph(parseInt(streamId?.toString()), parseInt(chainId as string))

  const [streamInfoData, setStreamInfoData] = useState<StreamInfoData>()
  const [streamData, setStreamData] = useState<OnchainStreamInfoData>()
  const [senderBalance, setSenderBalance] = useState<BigNumber>(Zero)
  const [recipientBalance, setRecipientBalance] = useState<BigNumber>(Zero)
  const [percentageStreamed, setPercentageStreamed] = useState<number>(0)
  const [totalWithdrawn, setTotalWithdrawn] = useState<BigNumber>(Zero)
  const [shouldRefreshPage, setShouldRefreshPage] = useState<boolean>(true)
  const [overralRecipientBalance, setOveralRecipientBalance] = useState<BigNumber>(Zero)

  const { toast } = useToast()
  const chain = useGetStreamChain(parseInt(chainId as string))

  const controller: AbortController = new AbortController();

  // Memoized formatted values
  const formattedData = useMemo(() => {
    if (!streamInfoFromSubgraph || !streamData) return null;

    const tokenDecimals = streamInfoFromSubgraph.token.decimals;
    const tokenSymbol = streamInfoFromSubgraph.token.symbol;

    return {
      totalAmount: formatTokenAmount(streamInfoFromSubgraph.deposit, tokenDecimals, {
        showSymbol: true,
        symbol: tokenSymbol,
        precision: 6
      }),
      streamedAmount: formatTokenAmount(overralRecipientBalance, tokenDecimals, {
        showSymbol: true,
        symbol: tokenSymbol
      }),
      availableToWithdraw: formatTokenAmount(recipientBalance, tokenDecimals, {
        showSymbol: true,
        symbol: tokenSymbol
      }),
      streamRate: formatStreamRate(streamData.ratePerSecond, tokenDecimals, tokenSymbol),
      startTime: formatDateTime(streamData.startTime, { format: 'full' }),
      endTime: formatDateTime(streamData.stopTime, { format: 'full' }),
      timeRemaining: formatTimeRemaining(streamData.stopTime),
      duration: formatDuration(streamData.startTime.toNumber(), streamData.stopTime.toNumber()),
      percentage: formatPercentage(percentageStreamed),
      senderAddress: formatAddress(streamData.sender, { startChars: 8, endChars: 6 }),
      recipientAddress: formatAddress(streamData.recipient, { startChars: 8, endChars: 6 }),
      depositFormatted: formatTokenAmount(streamData.deposit, tokenDecimals),
      remainingBalance: formatTokenAmount(streamData.remainingBalance, tokenDecimals, {
        showSymbol: true,
        symbol: tokenSymbol
      }),
      ratePerSecond: formatTokenAmount(streamData.ratePerSecond, tokenDecimals, {
        precision: 12,
        showSymbol: true,
        symbol: tokenSymbol
      }),
      ratePerHour: formatTokenAmount(
        streamData.ratePerSecond.mul(3600).toString(), 
        tokenDecimals,
        { showSymbol: true, symbol: tokenSymbol }
      ),
      ratePerDay: formatTokenAmount(
        streamData.ratePerSecond.mul(86400).toString(), 
        tokenDecimals,
        { showSymbol: true, symbol: tokenSymbol }
      ),
    };
  }, [streamInfoFromSubgraph, streamData, overralRecipientBalance, recipientBalance, percentageStreamed]);

  const getStreamBalancesOnchain = useCallback(async(): Promise<void> => {
      const controller: AbortController = new AbortController();

      if(!streamInfoFromSubgraph || !chainId || !userAddress || !streamContractReadInterface || !streamData) {return}

      try{
          const _senderBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.sender);
          if (controller.signal.aborted) return;
          setSenderBalance(_senderBalance)

          const _recipientBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.recipient);
          if (controller.signal.aborted) return;
          setRecipientBalance(_recipientBalance)
            
          const _totalWithdrawn: BigNumber = streamData?.deposit.sub(streamData?.remainingBalance);
          if (controller.signal.aborted) return;
          setTotalWithdrawn(_totalWithdrawn)

          const recipientTotal:BigNumber = _recipientBalance.add(_totalWithdrawn)
          if (controller.signal.aborted) return;
          setOveralRecipientBalance(recipientTotal)

          const streamedPercentage: number = calculateStreamedPercentage(recipientTotal, streamInfoFromSubgraph.deposit?.toString());
          if (controller.signal.aborted) return;
          setPercentageStreamed(streamedPercentage)

      }catch(error){
          if (!controller.signal.aborted) {
              console.error("Error while reading stream info for balances", error);
            }
      }
  },[streamInfoFromSubgraph, streamContractReadInterface, chainId,userAddress, setSenderBalance, setRecipientBalance, streamData])

  useEffect(() => {
    const getStreamBalancesOnchain = async(): Promise<void> => {
      if(!streamInfoFromSubgraph || !chainId || !userAddress || !streamContractReadInterface || !streamData) {return}

      try{
          const _senderBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.sender);
          if (controller.signal.aborted) return;
          setSenderBalance(_senderBalance)

          const _recipientBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.recipient);
          if (controller.signal.aborted) return;
          setRecipientBalance(_recipientBalance)
            
          const _totalWithdrawn: BigNumber = streamData?.deposit.sub(streamData?.remainingBalance);
          if (controller.signal.aborted) return;
          setTotalWithdrawn(_totalWithdrawn)

          const recipientTotal:BigNumber = _recipientBalance.add(_totalWithdrawn)
          if (controller.signal.aborted) return;
          setOveralRecipientBalance(recipientTotal)

          const streamedPercentage: number = calculateStreamedPercentage(recipientTotal, streamInfoFromSubgraph.deposit?.toString());
          if (controller.signal.aborted) return;
          setPercentageStreamed(streamedPercentage)

      }catch(error){
          if (!controller.signal.aborted) {
              console.error("Error while reading stream info for balances", error);
            }
      }
    }
    void getStreamBalancesOnchain()
  
    return () => {
      controller.abort();
    };
  }, [streamInfoFromSubgraph, streamContractReadInterface, chainId,userAddress, setSenderBalance, setRecipientBalance, streamData]);

  useEffect(() => {    
    async function getOnchainStreamInfoData(): Promise<void> {
      if(!chainId || !userAddress || !streamId) return;
              
      try{
        const streamInfo: OnchainStreamInfoData = await streamContractReadInterface.getStream(parseInt(streamId));
        if (controller.signal.aborted) return;
        setStreamData(streamInfo);

      }catch(error){
        if (!controller.signal.aborted) {
          console.error("Error while reading stream info", error);
        }
      }
    }
    void getOnchainStreamInfoData()
  
    return () => {
      controller.abort();
    };
  }, [chainId, userAddress, streamId, activeStreamContract, streamContractReadInterface, setStreamData]);

  function calculateStreamedPercentage(
    recipientTotal: BigNumber,
    totalDeposit: string | undefined
  ): number {
      if (!totalDeposit || totalDeposit === "0") return 0;
      const deposit = BigNumber.from(totalDeposit);
      if (deposit.isZero()) return 0;

      const percentage = recipientTotal
        .mul(10000)
        .div(deposit)
        .toNumber() / 100;

      return Math.min(percentage, 100); // Cap at 100%
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied",
        description: `${type} copied successfully!`,
        variant: "default"
      })
    } catch (err) {
      toast({
        title: "Error",
        description: `Failed to copy ${type}!`,
        variant: "destructive"
      })
    }
  };

  // Generate mock chart data based on actual stream data
  const streamingData = useMemo(() => {
    if (!streamData || !streamInfoFromSubgraph) return [];
    
    const startTime = streamData.startTime.toNumber();
    const endTime = streamData.stopTime.toNumber();
    const totalDuration = endTime - startTime;
    const ratePerSecond = parseFloat(formatTokenAmount(streamData.ratePerSecond, streamInfoFromSubgraph.token.decimals, { showFullPrecision: true }));
    
    const points = 24; // 24 data points
    const interval = totalDuration / points;
    
    return Array.from({ length: points }, (_, i) => {
      const timePoint = startTime + (i * interval);
      const elapsed = i * interval;
      const cumulative = ratePerSecond * elapsed;
      
      return {
        time: formatDateTime(timePoint, { format: 'time' }),
        cumulative: cumulative,
        rate: ratePerSecond * 3600, // Rate per hour for better visibility
      };
    });
  }, [streamData, streamInfoFromSubgraph]);

  const activityData = [
    { 
      time: formatDateTime(streamData?.startTime || 0, { format: 'time' }), 
      event: "Stream Started", 
      amount: "0", 
      txHash: "0xabc123..." 
    },
    { 
      time: formatDateTime((streamData?.startTime.toNumber() || 0) + 3600, { format: 'time' }), 
      event: "Withdrawal", 
      amount: formatTokenAmount(recipientBalance, streamInfoFromSubgraph?.token?.decimals || 18), 
      txHash: "0xdef456..." 
    },
    { 
      time: formatDateTime((streamData?.startTime.toNumber() || 0) + 7200, { format: 'time' }), 
      event: "Rate Adjustment", 
      amount: "0", 
      txHash: "0xghi789..." 
    },
  ];

  if (!formattedData || !streamInfoFromSubgraph || !streamData) {
    return (
       <div className="items-center justify-center text-center content-center py-12">
          <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Loading stream details...
          </h3>
          <p className="text-muted-foreground">Please wait while we fetch stream details</p>
          <div className="mt-4 flex justify-center">
            <div className="animate-spin w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full"></div>
          </div>
      </div>
    );
  }

  // Get stream status
  const streamStatus = getStreamStatus(streamInfoFromSubgraph);
  const isStreamActive = streamStatus === StreamStatus.Streaming;
  const isStreamCompleted = streamStatus === StreamStatus.Ended;
  const isStreamCancelled = streamStatus === StreamStatus.Cancelled;
  const isUserSender = streamData?.sender.toLowerCase() === userAddress?.toLowerCase();
  const isUserRecipient = streamData?.recipient.toLowerCase() === userAddress?.toLowerCase();

  return (
    <div className="space-y-8 mb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon"
          onClick={() => router.back()}
          className="bg-muted/20 border-border/50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              {streamInfoFromSubgraph.token.symbol} Stream
            </h1>
            <Badge className={`${
              isStreamActive ? "bg-green-500/20 text-green-400 border-green-500/50" :
              isStreamCompleted ? "bg-blue-500/20 text-blue-400 border-blue-500/50" :
              isStreamCancelled ? "bg-red-500/20 text-red-400 border-red-500/50" :
              "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
            }`}>
              {formatStreamStatus(streamStatus)}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            <span className="flex flex-row justify-start items-center gap-2">Chain: <Image src={chain?.logoUri as string} alt="chainlogo" width={20} height={20} className="rounded-full" /> {chain?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isUserSender && (
            <Button variant="destructive" disabled={!isStreamActive}>
              <Square className="w-4 h-4 mr-2" />
              Cancel Stream
            </Button>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Deposit</p>
                <Tooltip>
                  <TooltipTrigger>
                    <p className="text-2xl font-bold">{formattedData.totalAmount}</p>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-mono">{formattedData.depositFormatted} {streamInfoFromSubgraph.token.symbol}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <DollarSign className="w-8 h-8 text-crypto-cyan" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Streamed Amount</p>
                <p className="text-2xl font-bold">{formattedData.streamedAmount}</p>
                <p className="text-sm text-crypto-cyan">{formattedData.percentage} complete</p>
              </div>
              <TrendingUp className="w-8 h-8 text-crypto-orange" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Streaming Rate</p>
                <Tooltip>
                  <TooltipTrigger>
                    <p className="text-2xl font-bold">{formattedData.streamRate}</p>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-mono">
                      {formattedData.ratePerSecond} per second
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Activity className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {isStreamCompleted ? "Completed" : isStreamCancelled ? "Cancelled" : "Time Remaining"}
                </p>
                <p className="text-2xl font-bold">
                  {isStreamCompleted ? "✅ Done" : isStreamCancelled ? "❌ Cancelled" : formattedData.timeRemaining}
                </p>
                {isStreamActive && (
                  <p className="text-sm text-muted-foreground">
                    Duration: {formattedData.duration}
                  </p>
                )}
              </div>
              <Clock className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Withdraw Terminal - Only for recipients */}
          {isUserRecipient && !recipientBalance.isZero() && (
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-crypto-cyan" />
                  Available to Withdraw
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 bg-muted/10 rounded-lg border border-border/50">
                  <div>
                    <p className="text-2xl font-bold text-crypto-cyan">
                      {formattedData.availableToWithdraw}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Streaming at {formattedData.streamRate}
                    </p>
                  </div>
                  <WithdrawTerminal
                    tokenSymbol={streamInfoFromSubgraph.token.symbol}
                    availableAmount={formatTokenAmount(recipientBalance, streamInfoFromSubgraph.token.decimals)}
                    streamRate={formattedData.streamRate}
                    totalAmount={formattedData.totalAmount}
                    tokenDecimals={streamInfoFromSubgraph.token.decimals}
                    chainId={parseInt(chainId as string)}
                    sender={streamData.sender as string}
                    recipient={streamData.recipient as string}
                    streamContractAbi={activeStreamContractAbi}
                    streamContractAddress={activeStreamContract}
                    streamId={parseInt(streamId)}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stream Progress Visualization */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-crypto-cyan" />
                Stream Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{formattedData.percentage}</span>
                </div>
                <div className="w-full bg-muted/20 rounded-full h-3 mb-3">
                  <div 
                    className="bg-gradient-to-r from-crypto-cyan to-crypto-orange h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(percentageStreamed, 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Started {formatDateTime(streamData.startTime, { format: 'relative' })}</span>
                  <span>Ends {formatDateTime(streamData.stopTime, { format: 'relative' })}</span>
                </div>
              </div>

              {/* Chart */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={streamingData}>
                    <defs>
                      <linearGradient id="cumulativeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--crypto-cyan))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--crypto-cyan))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(value) => formatTokenAmount(value.toString(), 0, { compact: true })}
                    />
                    <RechartsTooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: any, name: string) => [
                        `${formatTokenAmount(value.toString(), 0)} ${streamInfoFromSubgraph.token.symbol}`,
                        name === 'cumulative' ? 'Cumulative Streamed' : 'Rate'
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      stroke="hsl(var(--crypto-cyan))"
                      fillOpacity={1}
                      fill="url(#cumulativeGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Stream Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Stream Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 text-sm">
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Start Date</p>
                    <p className="font-mono text-lg">{formattedData.startTime}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(streamData.startTime, { format: 'relative' })}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">End Date</p>
                    <p className="font-mono text-lg">{formattedData.endTime}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(streamData.stopTime, { format: 'relative' })}
                    </p>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Total Duration</p>
                    <p className="font-mono text-lg">{formattedData.duration}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Participants</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">Sender</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(streamData.sender, "sender address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <Tooltip>
                    <TooltipTrigger>
                      <p className="font-mono text-sm">{formattedData.senderAddress}</p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-mono text-xs">{streamData.sender}</p>
                    </TooltipContent>
                  </Tooltip>
                  {isUserSender && (
                    <Badge variant="outline" className="mt-1 text-xs">You</Badge>
                  )}
                </div>
                
                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">Recipient</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(streamData.recipient, "recipient address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <Tooltip>
                    <TooltipTrigger>
                      <p className="font-mono text-sm">{formattedData.recipientAddress}</p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-mono text-xs">{streamData.recipient}</p>
                    </TooltipContent>
                  </Tooltip>
                  {isUserRecipient && (
                    <Badge variant="outline" className="mt-1 text-xs">You</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Financial Summary */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {/* <DollarSign className="w-5 h-5 text-crypto-cyan" /> */}
                Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground">Total Deposited</p>
                    <p className="text-lg font-bold">
                      {formattedData.totalAmount}
                    </p>
                  </CardContent>
                </Card>
               
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground">Amount Streamed</p>
                    <p className="text-lg font-bold">
                      {formattedData.streamedAmount}
                    </p>
                  </CardContent>
                </Card>
               
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground">Remaining Balance</p>
                    <p className="text-lg font-bold">
                      {formattedData.remainingBalance}
                    </p>
                  </CardContent>
                </Card>
              
                 <Card className="bg-gradient-cosmic border-border/50">
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground">Available to Withdraw</p>
                    <p className="text-lg font-bold">
                      {formattedData.availableToWithdraw}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle>Stream Rate Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={streamingData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="time" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(value) => `${formatTokenAmount(value.toString(), 0)} ${streamInfoFromSubgraph.token.symbol}/h`}
                    />
                    <RechartsTooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: any) => [`${formatTokenAmount(value.toString(), 0)} ${streamInfoFromSubgraph.token.symbol}/h`, 'Streaming Rate']}
                    />
                    <Line
                      type="monotone"
                      dataKey="rate"
                      stroke="hsl(var(--crypto-orange))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--crypto-orange))", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Rate Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">Per Second</p>
                <p className="text-lg font-bold">
                  {formattedData.ratePerSecond}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-cosmic border-border/50">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">Per Hour</p>
                <p className="text-lg font-bold">
                  {formattedData.ratePerHour}
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-cosmic border-border/50">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">Per Day</p>
                <p className="text-lg font-bold">
                  {formattedData.ratePerDay}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {/* <Activity className="w-5 h-5 text-crypto-orange" /> */}
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {streamInfoFromSubgraph?.txs?.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/10 border border-border/50">
                    <div className="w-2 h-2 bg-crypto-cyan rounded-full"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{activity.event}</h4>
                        {/* <span className="text-sm text-muted-foreground">{activity.timestamp}</span> */}
                    <div className="flex items-center justify-between">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => copyToClipboard(activity.txhash || "", "transaction hash")}
                          className="p-1 h-auto"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                    </div>
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm text-muted-foreground font-mono">{formatAddress(activity.txhash || "")}</span>
                      </div>
                      <div className="flex items-center justify-between">
                       
                        <span className="text-sm text-muted-foreground">{formatDateTime(activity.timestamp, { format: 'full' })}</span>
                         <Button variant="ghost" size="sm" className="mt-2  p-2 h-auto text-crypto-cyan">
                          <Link 
                              href={`${chain?.blockExplorerUrl}/tx/${activity.txhash}`} 
                              target="_blank" 
                              className="flex flex-row items-center justify-start gap-2 "
                            >
                            <ExternalLink className="w-3 h-3 mr-1" />
                              View
                          </Link>
                    
                        </Button>
                      </div>
                    </div>

                  </div>
                  
             /**
            <div key={index | activity.timestamp } className="p-3 bg-muted/10 rounded-lg">
                  <div className="w-2 h-2 bg-crypto-cyan rounded-full"></div>
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">{activity.event}</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(activity.txhash || "")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">{formatAddress(activity.txhash || "")}</p>
                  <Button variant="ghost" size="sm" className="mt-2 p-2 h-auto text-crypto-cyan">
                    <Link 
                        href={`${chain?.blockExplorerUrl}/tx/${activity.txhash}`} 
                        target="_blank" 
                        className="flex flex-row items-center justify-start gap-2 "
                      >
                      <ExternalLink className="w-3 h-3 mr-1" />
                        View Transaction Onchain
                    </Link>
                    
                  </Button>
                </div>
              */
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Contract Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">Stream Contract</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(activeStreamContract || "", "stream contract address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">{formatAddress(activeStreamContract || "")}</p>
                  <Button variant="ghost" size="sm" className="mt-2 p-2 h-auto text-crypto-cyan">
                    <Link 
                        href={`${chain?.blockExplorerUrl}/address/${activeStreamContract}`} 
                        target="_blank" 
                        className="flex flex-row items-center justify-start gap-2 "
                      >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View Contract
                    </Link>
                    
                  </Button>
                </div>
                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">Token Contract</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(streamData.tokenAddress, "token address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">{formatAddress(streamData.tokenAddress)}</p>
                  <Button variant="ghost" size="sm"    className="mt-2 p-2 h-auto text-crypto-cyan">
                    <Link 
                        href={`${chain?.blockExplorerUrl}/token/${streamData.tokenAddress}`} 
                        target="_blank" 
                        className="flex flex-row items-center justify-start gap-2"
                      >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View Contract
                    </Link>
                    
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Technical Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Stream ID</p>
                    <p className="font-mono font-bold">{streamId}</p>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Chain</p>
                    <div className="flex flex-row justify-start items-center gap-2">
                      <Image src={chain?.logoUri as string} alt="chainlogo" width={20} height={20} className="rounded-full" />
                      <p className="font-mono font-bold">{chain?.name}</p>
                    </div>
                    
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Token Decimals</p>
                    <p className="font-mono font-bold">{streamInfoFromSubgraph.token.decimals}</p>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Stream Status</p> 
                    <p className="font-bold">{formatStreamStatus(streamStatus)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}