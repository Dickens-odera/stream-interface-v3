'use client'

import { useEffect, useState, useMemo } from "react";
import { StreamList } from "@/components/StreamList";
import { StatsCard } from "@/components/StatsCard";
import { ArrowUpFromLine, DollarSign, Plus, Users, Filter, Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getOutgoingStreams, IncomingStreamData } from "@/graphql/stream";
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
import { useOutgoingStreamsWithPrices } from "@/hooks/useOutgoingStreamsWithPrices";
import { formatUsdValue } from "@/lib/utils";
import { DashboardShimmerLoader } from "@/components/stream/DashboardShimmerLoader";

export default function OutgoingStreams() {
  const router = useRouter();
  const chainId = useChainId()
  const {address} = useAccount();
  const [loadingNotifications, setLoadingNotifications] = useState<string[]>([]);

  const queryClient = useQueryClient()

  const getOutgoingStreamApiData = async() =>{
      const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
      return fetchStreamsFromApiByChains(address as `0x${string}`, chainIds, "outgoing")
  }
  
  const {
    data: streamApiData, 
    isError, 
    isPending, 
    isLoading, 
    isSuccess
  } = useQuery({
    queryKey: ['outgoingStreams'],
    queryFn: getOutgoingStreamApiData,
    enabled: !!address
  })
  
  const withdrawFromStream = async() =>{}
  
  const mutation = useMutation({
    mutationFn: withdrawFromStream,
    onSuccess: () =>{
      queryClient.invalidateQueries({
        queryKey: ['outgoingStreams']
      })
    }
  })

  const {
    outgoingStreams,
    stats,
    legacyStats,
    isPricesLoading,
    pricesError
  } = useOutgoingStreamsWithPrices(streamApiData || [], address as string);

  useEffect(() => {
    const notifications = [];
    if (isLoading) notifications.push("Loading outgoing streams...");
    if (isPricesLoading) notifications.push("Fetching USD prices...");
    setLoadingNotifications(notifications);
  }, [isLoading, isPricesLoading]);

  const uniqueRecipientCount = useMemo((): string => {
    if (!outgoingStreams?.length) return "0";
    
    const uniqueRecipients = new Set(outgoingStreams.map(stream => stream.recipient));
    return uniqueRecipients.size.toString();
  }, [outgoingStreams]);

  const handleCreateNewStream = () => {
    router.push('/dashboard/streams/create');
  };

  if (isLoading && !outgoingStreams?.length) {
    return (
        <DashboardShimmerLoader 
          isDashboardShimmer={false} 
          title={"Outgoing Streams"} 
          description={"Manage and monitor tokens you're streaming to recipients."} 
        />
    );
  }

  if (isError && !outgoingStreams?.length) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Outgoing Streams
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor tokens you're streaming to recipients.
            </p>
          </div>
        </div>
        <div className="text-center py-12">
          <p className="text-red-500 text-lg">Failed to load outgoing streams</p>
          <button 
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['outgoingStreams'] });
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
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Outgoing Streams
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and monitor tokens you're streaming to recipients.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={handleCreateNewStream} 
            className="bg-crypto-orange hover:opacity-90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-glow"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Stream
          </Button>
        </div>
      </div>

      {/* Loading Notifications - Show when some data is still loading */}
      {loadingNotifications.length > 0 && outgoingStreams?.length > 0 && (
        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
            <span className="text-sm text-blue-400">
              {loadingNotifications.join(" • ")}
            </span>
          </div>
        </div>
      )}

      {/* Stats for outgoing streams */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Outgoing Value"
          value={formatUsdValue(stats.totalUsdValue)}
          subtitle="Cummulative USD value"
          icon={DollarSign}
          gradient="orange"
          isLoading={isLoading || isPricesLoading}
        />
        <StatsCard
          title="Currently Streaming"
          value={stats.statusBreakdown.active.toString()}
          subtitle={`${formatUsdValue(stats.statusBreakdown.active * stats.averageUsdValue)} USD value`}
          icon={ArrowUpFromLine}
          gradient="primary"
          isLoading={isLoading}
        />
        <StatsCard
          title="Total Outgoing"
          value={stats.total.toString()}
          subtitle="All-time streams"
          icon={ArrowUpFromLine}
          gradient="secondary"
          isLoading={isLoading}
        />
        <StatsCard
          title="Recipients"
          value={uniqueRecipientCount}
          subtitle="Unique addresses"
          icon={Users}
          gradient="cyan"
          isLoading={isLoading}
        />
      </div>

      {/* Streams Grid */}
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">Your Outgoing Streams</h2>
            <div className="text-sm text-muted-foreground">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
          
          <StreamList 
            streams={outgoingStreams} 
            title="Your Outgoing Streams"
            currentUserAddress={address as `0x${string}`}
            shouldAddStreamTypeFilter={false}
            isPartiallyLoading={{
              outgoing: isLoading,
              incoming: false,
              hasData: !!outgoingStreams?.length
            }}
          />
        </div>
      </div>
    </div>
  );
}