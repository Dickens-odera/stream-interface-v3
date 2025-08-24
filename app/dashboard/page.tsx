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
import Link from "next/link"
import { useAccount, useChainId } from "wagmi";
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'
import { fetchStreamsFromApiByChains } from "@/app/actions/streams";
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import StreamsShimmerLoader from "@/components/StreamsShimmerLoader";
import { useCombinedStreamsWithPrices } from "@/hooks/useCombinedStreamsWithPrices";
import { useEffect, useState } from "react";
import {formatUsdValue} from "@/lib/utils"
import { DashboardShimmerLoader } from "@/components/stream/DashboardShimmerLoader";

export default function DashboardHome() {
  const {address: userAddress} = useAccount()
  const [loadingNotifications, setLoadingNotifications] = useState<string[]>([]);

  const queryClient = useQueryClient()

  const getStreamApiData = async() =>{
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(userAddress as `0x${string}`, chainIds, "outgoing")
  }

  const getIncomingStreamApiData = async() =>{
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
    queryFn: getStreamApiData,
    enabled: !!userAddress
  })

  const {
    data: incomingStreamApiData, 
    isError: incomingStreamError, 
    isPending: incomingStreamPending, 
    isLoading: incomingStreamLoading, 
    isSuccess: incomingStreamSuccess
  } = useQuery({
      queryKey: ['incomingStreamsData'],
      queryFn: getIncomingStreamApiData,
      enabled: !!userAddress
  })

  const mutation = useMutation({
      mutationFn: async () => {},
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['outgoingStreams']
        });
        queryClient.invalidateQueries({
          queryKey: ['incomingStreamsData']
        });
      }
  });

  // Progressive loading logic
  const hasOutgoingData = isSuccess && outgoingStreamData;
  const hasIncomingData = incomingStreamSuccess && incomingStreamApiData;
  const hasAnyData = hasOutgoingData || hasIncomingData;

  // Only show main loader when NO data is available
  const shouldShowMainLoader = !hasAnyData && (isLoading || incomingStreamLoading);
  const shouldShowError = !hasAnyData && (isError && incomingStreamError);

  // Enhanced hook with USD values
  const { 
    combinedStreams, 
    stats, 
    incomingStats, 
    outgoingStats,
    legacyStats,
    legacyIncomingStats,
    legacyOutgoingStats,
    isPricesLoading,
    pricesError
  } = useCombinedStreamsWithPrices(
    outgoingStreamData || [],
    incomingStreamApiData || [],
    userAddress as string
  );

  // Track loading notifications
  useEffect(() => {
    const notifications = [];
    if (isLoading) notifications.push("Loading outgoing streams...");
    if (incomingStreamLoading) notifications.push("Loading incoming streams...");
    if (isPricesLoading) notifications.push("Fetching USD prices...");
    setLoadingNotifications(notifications);
  }, [isLoading, incomingStreamLoading, isPricesLoading]);

  // Show main loader only when no data is available
  if (shouldShowMainLoader) {
      return(
        <DashboardShimmerLoader 
          isDashboardShimmer={true} 
          title={"Welcome to Your Dashboard"} 
          description={"Monitor your token streams, portfolio, and create new streams across multiple chains."} 
        />
      )

  }

  // Show error only when no data is available and both queries failed
  if (shouldShowError) {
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
        <div className="text-center py-12">
          <p className="text-red-500 text-lg">Failed to load stream data</p>
          <button 
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['outgoingStreams'] });
              queryClient.invalidateQueries({ queryKey: ['incomingStreamsData'] });
            }}
            className="mt-4 px-4 py-2 bg-gradient-primary text-white rounded-lg hover:opacity-90 transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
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

      {/* Loading Notifications - Show when some data is still loading */}
      {loadingNotifications.length > 0 && hasAnyData && (
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="text-sm text-blue-400">
              {loadingNotifications.join(" • ")}
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Value Locked */}
        <StatsCard
          title="Total Value Locked"
          value={formatUsdValue(stats.totalUsdValue)}
          subtitle="Across all streams"
          icon={DollarSign}
          gradient="primary"
          isLoading={isLoading && incomingStreamLoading && isPricesLoading}
        />

        {/* Active Streams */}
        <StatsCard
          title="Active Streams"
          value={stats.statusBreakdown.active.toString()}
          subtitle={`${formatUsdValue(stats.statusBreakdown.active * stats.averageUsdValue)} active value`}
          icon={Activity}
          gradient="cyan"
          isLoading={isLoading && incomingStreamLoading}
        />

        {/* Incoming Streams */}
        <StatsCard
          title="Incoming Streams"
          value={incomingStats.total.toString()}
          subtitle={`${formatUsdValue(incomingStats.totalUsdValue)} total value`}
          icon={ArrowDownToLine}
          gradient="orange"
          isLoading={incomingStreamLoading || isPricesLoading}
        />

        {/* Outgoing Streams */}
        <StatsCard
          title="Outgoing Streams"
          value={outgoingStats.total.toString()}
          subtitle={`${formatUsdValue(outgoingStats.totalUsdValue)} total value`}
          icon={ArrowUpToLine}
          gradient="secondary"
          isLoading={isLoading || isPricesLoading}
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
          <Link href={"/dashboard/referrals"} className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            Refer and Earn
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
          
          {/* Show StreamList with enhanced data including USD values */}
          <StreamList 
            streams={combinedStreams} 
            title="All Streams"
            currentUserAddress={userAddress as `0x${string}`}
            shouldAddStreamTypeFilter={true}
            isPartiallyLoading={{
              outgoing: isLoading,
              incoming: incomingStreamLoading,
              hasData: hasAnyData as boolean
            }}
          />
        </div>
      </div>
    </div>
  );
}