'use client'

import { useEffect, useState, useMemo } from "react";
import { StreamList } from "@/components/StreamList";
import { StatsCard } from "@/components/StatsCard";
import { ArrowDownToLine, DollarSign, Clock, Loader, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { getIncomingStreams, getOutgoingStreams, IncomingStreamData } from "@/graphql/stream";
import { useChainId, useAccount } from "wagmi";
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'
import { fetchStreamsFromApiByChain, fetchStreamsFromApiByChains } from "@/app/actions/streams";
import { StreamApiData } from "@/helpers/stream";
import StreamLoader from "@/components/StreamLoader";
import StreamsShimmerLoader from "@/components/StreamsShimmerLoader";
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import { useIncomingStreamsWithPrices } from "@/hooks/useIncomingStreamsWithPrices";
import { formatUsdValue } from "@/lib/utils";
import { DashboardShimmerLoader } from "@/components/stream/DashboardShimmerLoader";

export default function IncomingStreams() {
  const router = useRouter();
  const chainId = useChainId()
  const {address} = useAccount();
  const [loadingNotifications, setLoadingNotifications] = useState<string[]>([]);

  const queryClient = useQueryClient()

  const getStreamApiData = async() =>{
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(address as `0x${string}`, chainIds, "incoming")
  }

  const {
    data: streamApiData, 
    isError, 
    isPending, 
    isLoading, 
    isSuccess
  } = useQuery({
    queryKey: ['incomingStreamsData'],
    queryFn: getStreamApiData,
    enabled: !!address
  })

  const createStream = async() =>{}

  const mutation = useMutation({
    mutationFn: createStream,
    onSuccess: () =>{
      queryClient.invalidateQueries({
        queryKey: ['incomingStreamsData']
      })
    }
  })

  const {
    incomingStreams,
    stats,
    legacyStats,
    isPricesLoading,
    pricesError
  } = useIncomingStreamsWithPrices(streamApiData || [], address as string);

  useEffect(() => {
    const notifications = [];
    if (isLoading) notifications.push("Loading incoming streams...");
    if (isPricesLoading) notifications.push("Fetching USD prices...");
    setLoadingNotifications(notifications);
  }, [isLoading, isPricesLoading]);

  const uniqueSenderCount = useMemo((): string => {
    if (!incomingStreams?.length) return "0";
    
    const uniqueSenders = new Set(incomingStreams.map(stream => stream.sender));
    return uniqueSenders.size.toString();
  }, [incomingStreams]);

  const averageStreamDuration = useMemo((): string => {
    if (!incomingStreams?.length) return "0h";
    
    const activeStreams = incomingStreams.filter(stream => stream.status === "active");
    if (!activeStreams.length) return "0h";
    
    // Calculate average duration based on active streams
    // This is a simplified calculation - you might want to use actual stream duration data
    const totalHours = activeStreams.length * 4.2; // Placeholder calculation
    const avgHours = totalHours / activeStreams.length;
    
    return `${avgHours.toFixed(1)}h`;
  }, [incomingStreams]);

  const handleStreamClick = (stream: any) => {
    router.push(`/dashboard/streams/incoming/${stream.id}`);
  };

  if (isLoading && !incomingStreams?.length) {
    return (
      <DashboardShimmerLoader 
        isDashboardShimmer={false} 
        title={"Incoming Streams"} 
        description={"Monitor tokens flowing to your wallet from various senders."} 
      />
    );
  }

  if (isError && !incomingStreams?.length) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Incoming Streams
          </h1>
          <p className="text-muted-foreground">
            Monitor tokens flowing to your wallet from various senders.
          </p>
        </div>
        <div className="text-center py-12">
          <p className="text-red-500 text-lg">Failed to load incoming streams</p>
          <button 
            onClick={() => {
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
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Incoming Streams
        </h1>
        <p className="text-muted-foreground">
          Monitor tokens flowing to your wallet from various senders.
        </p>
      </div>

      {/* Loading Notifications - Show when some data is still loading */}
      {loadingNotifications.length > 0 && incomingStreams?.length > 0 && (
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="text-sm text-blue-400">
              {loadingNotifications.join(" • ")}
            </span>
          </div>
        </div>
      )}

      {/* Stats for incoming streams */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Incoming Value"
          value={formatUsdValue(stats.totalUsdValue)}
          subtitle="Cummulative USD value"
          icon={DollarSign}
          gradient="cyan"
          isLoading={isLoading || isPricesLoading}
        />
        <StatsCard
          title="Currently Incoming"
          value={stats.statusBreakdown.active.toString()}
          subtitle={`${formatUsdValue(stats.statusBreakdown.active * stats.averageUsdValue)} USD value`}
          icon={ArrowDownToLine}
          gradient="primary"
          isLoading={isLoading}
        />
        <StatsCard
          title="Total Incoming"
          value={stats.total.toString()}
          subtitle="All-time streams"
          icon={ArrowDownToLine}
          gradient="secondary"
          isLoading={isLoading}
        />
        <StatsCard
          title="Senders"
          value={uniqueSenderCount}
          subtitle="Unique addresses"
          icon={Users}
          gradient="orange"
          isLoading={isLoading}
        />
      </div>

      {/* Streams Grid */}
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Your Incoming Streams</h2>
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
          
          <StreamList 
            streams={incomingStreams} 
            title="Your Incoming Streams"
            currentUserAddress={address as `0x${string}`}
            shouldAddStreamTypeFilter={false}
            isPartiallyLoading={{
              outgoing: false,
              incoming: isLoading,
              hasData: !!incomingStreams?.length
            }}
          />
        </div>
      </div>
    </div>
  );
}