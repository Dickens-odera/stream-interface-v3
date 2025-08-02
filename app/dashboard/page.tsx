'use client'

import { 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  ArrowUpToLine
 } from "lucide-react";
import { StreamList } from "@/components/StreamList";
import { StatsCard } from "@/components/StatsCard";
import { StreamCard } from "@/components/StreamCard";
import Link from "next/link"
import { BigNumber } from "@ethersproject/bignumber";
import { useAccount, useChainId } from "wagmi";
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'
import { fetchStreamsFromApiByChain, fetchStreamsFromApiByChains } from "@/app/actions/streams";
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import { StreamApiData } from "@/helpers/stream";
import StreamsShimmerLoader from "@/components/StreamsShimmerLoader";
import { useCombinedStreams, StreamStats } from "@/hooks/useCombinedStreams";

export default function DashboardHome() {
  const {address: userAddress} = useAccount()
  const currentChainId = useChainId()

  const queryClient = useQueryClient()

  const getStreamApiData = async() =>{
      //return fetchStreamsFromApiByChain(address as `0x${string}`, chainId, "incoming")
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(userAddress as `0x${string}`, chainIds, "outgoing")
  }

  const getIncomingStreamApiData = async() =>{
    //return fetchStreamsFromApiByChain(address as `0x${string}`, chainId, "incoming")
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(userAddress as `0x${string}`, chainIds, "incoming")
  }

  const {
    data: outgoingStreamData, 
    isError, 
    isPending, 
    isLoading, 
    isSuccess
  } = useQuery({
    queryKey: ['outgoingStreams'],
    queryFn: getStreamApiData
  })

  const createStream = async() =>{}

  const {
    data: incomingStreamApiData, 
    isError: incomingStreamError, 
    isPending: incomingStreamPensing, 
    isLoading: incomingStreamLoading, 
    isSuccess: incomingStreamSuccess
  } = useQuery({
      queryKey: ['incomingStreamsData'],
      queryFn: getIncomingStreamApiData
  })

  const mutation = useMutation({
      mutationFn: createStream,
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['outgoingStreams']
        });
        queryClient.invalidateQueries({
          queryKey: ['incomingStreamsData']
        });
      }
  });

  const { 
    combinedStreams, 
    stats, 
    incomingStats, 
    outgoingStats,
    legacyStats,
    legacyIncomingStats,
    legacyOutgoingStats
  } = useCombinedStreams(
    outgoingStreamData || [],
    incomingStreamApiData || [],
    userAddress as string
  );

  const recentStreams = [
    {
      id: 1,
      tokenSymbol: "USDT",
      deposit: BigNumber.from(10000999),
      sender: "0x742d35cc6abf4f1a...",
      status: "active" as const,
      startTime: "",
      stopTime: "",
      recipient: "0x742d35cc6abf4f1a...",
      ratePerSecond: BigNumber.from(200),
      senderBalance: BigNumber.from(800),
      recipientBalance: BigNumber.from(200),
      chainId: 1,
      streamedPercentage: "20.00",
      decimals: 6,
      timestamp:"",
      tokenAddress: ""
    },
    {
      id: 2,
      tokenSymbol: "WBTC",
      deposit: BigNumber.from(50000000),
      sender: "0x742d35cc6abf4f1a...",
      status: "ended" as const,
      startTime: "",
      stopTime: "",
      recipient: "0x742d35cc6abf4f1a...",
      ratePerSecond: BigNumber.from(1),
      senderBalance: BigNumber.from(0),
      recipientBalance: BigNumber.from(2),
      chainId: 1,
      streamedPercentage: "100.00",
      decimals: 8,
      timestamp:"",
      tokenAddress: ""
    },
    {
      id: 3,
      tokenSymbol: "USDC",
      deposit: BigNumber.from(1500000000),
      sender: "0x742d35cc6abf4f1a...",
      status: "active" as const,
      startTime: "",
      stopTime: "",
      recipient: "0x742d35cc6abf4f1a...",
      ratePerSecond: BigNumber.from(12),
      senderBalance: BigNumber.from(500),
      recipientBalance: BigNumber.from(1000),
      chainId: 1,
      streamedPercentage: "30",
      decimals: 6,
      timestamp:"",
      tokenAddress: ""
    }
  ];

  if(isLoading){
      return (
        <>
          <StreamsShimmerLoader 
            isDashboardShimmer={true} 
            title={"Welcome to Your Dashboard"} 
            description={"Monitor your token streams, portfolio, and create new streams across multiple chains."} 
          />
        </>
      )
    }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Welcome to Your Dashboard
        </h1>
        <p className="text-muted-foreground">
          Monitor your token streams, portfolio, and create new streams across multiple chains.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* <StatsCard
          title="Total Value Locked"
          value="$12,750"
          subtitle="Across all chains"
          icon={DollarSign}
          trend={{ value: "12.5%", positive: true }}
          gradient="primary"
        /> */}
        <StatsCard
          title="Total Streams"
          value={stats.total.toString()}
          subtitle="All streams combined"
          icon={Activity} //{ArrowUpFromLine}
          gradient="primary"
        />
        <StatsCard
          title="Active Streams"
          value={stats.statusBreakdown.active.toString()}
          subtitle="Currently streaming"
          icon={Activity}
          gradient="cyan"
        />
        <StatsCard
          title="Incoming Streams"
          value={incomingStats.total.toString()}
          subtitle="Streams flowing in"
          icon={ArrowDownToLine}
          gradient="orange"
        />
        {/* <StatsCard
          title="Monthly Volume"
          value="$24.5K"
          subtitle="This month"
          icon={TrendingUp}
          trend={{ value: "8.2%", positive: true }}
          gradient="orange"
        /> */}
        <StatsCard
          title="Outgoing Streams"
          value={outgoingStats.total.toString()}
          subtitle="Streams flowing out"
          icon={ArrowUpToLine}
          gradient="secondary"
        />
      </div>
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <h3 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href={"/dashboard/streams/create"} className="bg-gradient-primary hover:opacity-90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-glow">
            Create New Stream
          </Link>
          <Link href={"/dashboard/streams/outgoing"} className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            My Streams
          </Link>
          {/* <Link href={"/dashboard/vesting"}  className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            Manage Vesting Schedules
          </Link> */}
          <Link href={"/dashboard/referrals"}  className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            Reffer and Earn
          </Link>
        </div>
      </div>

      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
          <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-foreground">Recent Streams</h2>
                    <div className="text-sm text-muted-foreground">
                      Last updated: {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                <StreamList 
                    streams={combinedStreams} 
                    title="All Streams"
                    currentUserAddress={userAddress as `0x${string}` }
                    shouldAddStreamTypeFilter={true}
                  />
              {/* <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {incomingStreamData?.map((stream, index) => (
                  <StreamCard key={index} {...stream} />
                ))}
              </div> */}
            </div>

        </div>
    </div>
  );
}