'use client';

import { useRouter, useParams, useSearchParams } from "next/navigation";
import { useState, useMemo, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  BarChart3
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import WithdrawTerminal from "@/components/WithdrawTerminal";
import { useActiveStreamContract, useContract, useActiveStreamContractByChainId, useGetContractByChainId } from "@/hooks/useActiveStreamContract"
import erc20ABI from "@/lib/constants/abis/erc20";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import { Zero } from "@ethersproject/constants";
import useGetSingleStreamDataFromSubgraph from "@/hooks/stream/useGetSingleStreamData"
import { 
  getTokenInfo, 
  getTokenDecimals, 
  DEFAULT_TOKEN_DECIMALS, 
  getTokenSymbol 
} from '@/helpers/tokens'
import { BigNumber } from "@ethersproject/bignumber";
import { useAccount, useChainId } from "wagmi";
import {StreamInfoData, OnchainStreamInfoData, getStreamStatus} from "@/helpers/stream"
import type { Stream } from "@/helpers/stream";
import { StreamStatus } from "@/helpers/stream"

export default function StreamDetails() {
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

  //const streamStatus = getStreamStatus(streamInfoFromSubgraph)

  const [streamInfoData, setStreamInfoData] = useState<StreamInfoData>()
  const [streamData, setStreamData] = useState<OnchainStreamInfoData>()

  const [senderBalance, setSenderBalance] = useState<BigNumber>(Zero)
  const [recipientBalance, setRecipientBalance] = useState<BigNumber>(Zero)
  const [percentageStreamed, setPercentageStreamed] = useState<number>(0)
  const [totalWithdrawn, setTotalWithdrawn] = useState<BigNumber>(Zero)
  const [shouldRefreshPage, setShouldRefreshPage] = useState<boolean>(true)
  const [overralRecipientBalance, setOveralRecipientBalance] = useState<BigNumber>(Zero)

  const controller: AbortController = new AbortController();

  const getStreamBalancesOnchain = useCallback(async(): Promise<void> => {
      const controller: AbortController = new AbortController();

      if(!streamInfoFromSubgraph || !chainId || !userAddress || !streamContractReadInterface || !streamData) {return}

      try{
          const _senderBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.sender);

          if (controller.signal.aborted) {
              return;
          }
            
          setSenderBalance(_senderBalance)

          const _recipientBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.recipient);

          if (controller.signal.aborted) {
              return;
          }
            
          setRecipientBalance(_recipientBalance)
            
          const _totalWithdrawn: BigNumber = streamData?.deposit.sub(streamData?.remainingBalance);

          if (controller.signal.aborted) {
              return;
          }

          setTotalWithdrawn(_totalWithdrawn)

          const recipientTotal:BigNumber = _recipientBalance.add(_totalWithdrawn)

          if (controller.signal.aborted) {
              return;
          }

          setOveralRecipientBalance(recipientTotal)

          if (controller.signal.aborted) {
              return;
          }

          //const streamedPercentage: number = ((recipientTotal / BigNumber.from(streamInfoFromSubgraph.deposit?.toString())) * 100)
          const streamedPercentage: number = calculateStreamedPercentage(recipientTotal, streamInfoFromSubgraph.deposit?.toString());

          if (controller.signal.aborted) {
              return;
          }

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

          if (controller.signal.aborted) {
              return;
          }
            
          setSenderBalance(_senderBalance)

          const _recipientBalance: BigNumber = await streamContractReadInterface.balanceOf(streamInfoFromSubgraph.id, streamInfoFromSubgraph.recipient);

          if (controller.signal.aborted) {
              return;
          }
          
          console.log(_recipientBalance.toString())
          setRecipientBalance(_recipientBalance)
            
          const _totalWithdrawn: BigNumber = streamData?.deposit.sub(streamData?.remainingBalance);

          if (controller.signal.aborted) {
              return;
          }

          setTotalWithdrawn(_totalWithdrawn)

          const recipientTotal:BigNumber = _recipientBalance.add(_totalWithdrawn)

          if (controller.signal.aborted) {
              return;
          }

          setOveralRecipientBalance(recipientTotal)

          if (controller.signal.aborted) {
              return;
          }

          //const streamedPercentage: number = ((recipientTotal / BigNumber.from(streamInfoFromSubgraph.deposit?.toString())) * 100)
          const streamedPercentage: number = calculateStreamedPercentage(recipientTotal, streamInfoFromSubgraph.deposit?.toString());

          if (controller.signal.aborted) {
              return;
          }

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
  }, [streamInfoFromSubgraph, streamContractReadInterface, chainId,userAddress, setSenderBalance, setRecipientBalance, streamData]);//

  useEffect(() => {    
    //const controller: AbortController = new AbortController();
  
    async function getOnchainStreamInfoData(): Promise<void> {
      if(!chainId || !userAddress) { return };
  
      if(!streamId){
        return;
      }
              
      try{
        const streamInfo: OnchainStreamInfoData = await streamContractReadInterface.getStream(parseInt(streamId));
        console.log(streamInfo)
        if (controller.signal.aborted) {
          return;
        }
                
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
      if (!totalDeposit || totalDeposit === "0") {
        return 0;
      }

      const deposit = BigNumber.from(totalDeposit);
      
      if (deposit.isZero()) {
        return 0;
      }

      const percentage = recipientTotal
        .mul(10000)
        .div(deposit)
        .toNumber() / 100;

      return Math.min(percentage, 100); // Cap at 100%
  }

  // Mock stream data
  const stream = {
    id: streamId || "1",
    direction: "incoming" as const,
    tokenName: "USDC",
    tokenSymbol: "USDC",
    amount: "1,250.00",
    sender: "0x742d35cc6abf4f1a8b9c0d1e2f3g4h5i6j7k8l9m",
    recipient: "0x1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t",
    progress: 65,
    timeRemaining: "2h 15m",
    rate: "0.05",
    status: "active" as const,
    chain: "Base",
    startDate: "2024-01-15T10:00:00Z",
    endDate: "2024-01-15T18:00:00Z",
    totalDuration: "8h",
    streamedAmount: "812.50",
    remainingAmount: "437.50",
    transactionHash: "0xabc123def456ghi789jkl012mno345pqr678stu901vwx234yz567890",
    contractAddress: "0x1234567890abcdef1234567890abcdef12345678"
  };

  // Mock chart data
  const streamingData = [
    { time: "00:00", cumulative: 0, rate: 0 },
    { time: "01:00", cumulative: 62.5, rate: 0.05 },
    { time: "02:00", cumulative: 125, rate: 0.05 },
    { time: "03:00", cumulative: 187.5, rate: 0.05 },
    { time: "04:00", cumulative: 250, rate: 0.05 },
    { time: "05:00", cumulative: 312.5, rate: 0.05 },
    { time: "06:00", cumulative: 375, rate: 0.05 },
    { time: "07:00", cumulative: 437.5, rate: 0.05 },
    { time: "08:00", cumulative: 500, rate: 0.05 },
    { time: "09:00", cumulative: 562.5, rate: 0.05 },
    { time: "10:00", cumulative: 625, rate: 0.05 },
    { time: "11:00", cumulative: 687.5, rate: 0.05 },
    { time: "12:00", cumulative: 750, rate: 0.05 },
    { time: "13:00", cumulative: 812.5, rate: 0.05 },
  ];

  const activityData = [
    { time: "10:00", event: "Stream Started", amount: "0", txHash: "0xabc123..." },
    { time: "11:00", event: "Withdrawal", amount: "62.5", txHash: "0xdef456..." },
    { time: "13:00", event: "Rate Adjustment", amount: "0", txHash: "0xghi789..." },
  ];

  return (
    <div className="space-y-8">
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
              {streamInfoFromSubgraph?.token?.symbol} Stream
            </h1>
            <Badge className={`${
              stream.status === "active" ? "bg-green-500/20 text-green-400 border-green-500/50" :
              stream.status === "completed" ? "bg-blue-500/20 text-blue-400 border-blue-500/50" :
              "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
            }`}>
              {stream.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            Stream ID: {streamId} • Chain: {chainId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* <Button variant="outline" className="bg-muted/20 border-border/50">
            <ExternalLink className="w-4 h-4 mr-2" />
            View on Explorer
          </Button> */}
          {streamData?.sender.toLowerCase() == userAddress?.toLowerCase() && (
            <>
              {/* <Button className="bg-yellow-500/20 text-yellow-400 border-yellow-500/50 hover:bg-yellow-500/30">
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button> */}
              <Button variant="destructive">
                <Square className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold">{((parseFloat(streamInfoFromSubgraph?.deposit)) / Math.pow(10, streamInfoFromSubgraph?.token.decimals)).toFixed(2)} {streamInfoFromSubgraph?.token.symbol}</p>
              </div>
              <DollarSign className="w-8 h-8 text-crypto-cyan" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Streamed</p>
                <p className="text-2xl font-bold">{stream.streamedAmount} {streamInfoFromSubgraph?.token?.symbol}</p>
                <p className="text-sm text-crypto-cyan">{percentageStreamed?.toString()}% complete</p>
              </div>
              <TrendingUp className="w-8 h-8 text-crypto-orange" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rate</p>
                <p className="text-2xl font-bold">{(parseFloat(streamData?.ratePerSecond.toString() as string) / Math.pow(10, streamInfoFromSubgraph?.token?.decimals)).toFixed(10)} {streamInfoFromSubgraph?.token?.symbol}/s</p>
              </div>
              <Activity className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Time Remaining</p>
                <p className="text-2xl font-bold">{stream.timeRemaining}</p>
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
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Withdraw Terminal - Only for incoming streams */}
          {streamData?.sender.toLowerCase() === userAddress?.toLowerCase() && (
            <WithdrawTerminal
              tokenSymbol={streamInfoFromSubgraph?.token?.symbol}
              availableAmount={(parseFloat(recipientBalance.toString()) / Math.pow(10, streamInfoFromSubgraph?.token?.decimals)).toString()}
              streamRate={(parseFloat(streamData?.ratePerSecond.toString() as string) / Math.pow(10, streamInfoFromSubgraph?.token?.decimals)).toFixed(6)}
              totalAmount={(parseFloat(streamInfoFromSubgraph?.deposit) / Math.pow(10, streamInfoFromSubgraph?.token?.decimals)).toFixed(2)}
            />
          )}

          {/* Streaming Progress Chart */}
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-crypto-cyan" />
                Streaming Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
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
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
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
                <CardTitle>Stream Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Start Date</p>
                    <p className="font-mono">{new Date(streamData?.startTime?.toString() as string).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">End Date</p>
                    <p className="font-mono">{new Date(streamData?.stopTime?.toString() as string).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Duration</p>
                    <p className="font-mono">{stream.totalDuration}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Chain</p>
                    <p className="font-mono">{stream.chain}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Addresses</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-muted-foreground text-sm">Sender</p>
                  <p className="font-mono text-sm break-all">{streamData?.sender as string}</p>
                  <Button variant="ghost" size="sm" className="mt-1 p-0 h-auto text-crypto-cyan">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Profile
                  </Button>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Recipient</p>
                  <p className="font-mono text-sm break-all">{streamData?.recipient as string}</p>
                  <Button variant="ghost" size="sm" className="mt-1 p-0 h-auto text-crypto-cyan">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle>Stream Rate Over Time</CardTitle>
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
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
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
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-crypto-orange" />
                Stream Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityData.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/10 border border-border/50">
                    <div className="w-2 h-2 bg-crypto-cyan rounded-full"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{activity.event}</h4>
                        <span className="text-sm text-muted-foreground">{activity.time}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-1">
                        {activity.amount !== "0" && (
                          <span className="text-sm">
                            Amount: <span className="font-mono text-crypto-cyan">{activity.amount} {streamInfoFromSubgraph?.token?.symbol}</span>
                          </span>
                        )}
                        <span className="text-sm text-muted-foreground font-mono">{activity.txHash}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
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
                <div>
                  <p className="text-muted-foreground text-sm">Contract Address</p>
                  <p className="font-mono text-sm break-all">{stream.contractAddress}</p>
                  <Button variant="ghost" size="sm" className="mt-1 p-0 h-auto text-crypto-cyan">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Contract
                  </Button>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Transaction Hash</p>
                  <p className="font-mono text-sm break-all">{stream.transactionHash}</p>
                  <Button variant="ghost" size="sm" className="mt-1 p-0 h-auto text-crypto-cyan">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Transaction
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
                  <div>
                    <p className="text-muted-foreground">Block Confirmations</p>
                    <p className="font-mono">142</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Gas Used</p>
                    <p className="font-mono">125,000</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Gas Price</p>
                    <p className="font-mono">15 gwei</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Network</p>
                    <p className="font-mono">{stream.chain}</p>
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