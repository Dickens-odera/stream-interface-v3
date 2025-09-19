'use client'

import { useEffect, useState, useMemo } from "react";
import { StreamList } from "@/components/StreamList";
import { StatsCard } from "@/components/StatsCard";
import { ArrowDownToLine, DollarSign, Clock, Loader, Users, AlertTriangle, RefreshCw, Wifi } from "lucide-react";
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth";

export default function IncomingStreams() {
  const router = useRouter();
  const chainId = useChainId()
  const {address} = useAccount();
  const {session} = useAuth()
  
  const [loadingNotifications, setLoadingNotifications] = useState<string[]>([]);

  const queryClient = useQueryClient()

  const getStreamApiData = async() =>{
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(session?.address as `0x${string}`, chainIds, "incoming")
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
    enabled: !!session?.address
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
  } = useIncomingStreamsWithPrices(streamApiData || [], session?.address as string);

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
        title={"Incoming Payments"} 
        description={"Monitor tokens continously streaming to your wallet from various senders."} 
        loadingText="Loading incoming streamed payments..."
      />
    );
  }

  if (isError && !incomingStreams?.length) {
    return (
              <div className="space-y-8">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                    Incoming Payments
                  </h1>
                  <p className="text-muted-foreground">
                    Monitor tokens continously streaming to your wallet from various senders.
                  </p>
                </div>
      
                {/* Modern Error UI */}
                <div className="flex items-center justify-center py-12">
                  <Card className="max-w-lg w-full bg-gradient-cosmic border bg-red-500/10 border-red-500/20">
                    <CardContent className="p-8 text-center space-y-6">
                      {/* Error Icon */}
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 border-red-500/20 border-2">
                        <AlertTriangle className="w-8 h-8 text-red-400" />
                      </div>
      
                      {/* Error Message */}
                      <div className="space-y-2">
                        <h2 className="text-xl font-semibold text-red-400">
                          Failed to Load Stream Data
                        </h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          We encountered an error while loading your streams. Please try again or refresh the page.
                        </p>
                      </div>
      
                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-4">
                        <Button 
                          onClick={() => {
                            queryClient.invalidateQueries({ queryKey: ['incomingStreamsData'] });
                          }}
                          className="flex-1 bg-gradient-primary hover:opacity-90 text-white font-medium transition-all duration-300 hover:shadow-glow"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Try Again
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => window.location.reload()}
                          className="flex-1 bg-muted/20 hover:bg-muted/30 backdrop-blur-sm border-border/50 transition-all duration-300"
                        >
                          <Wifi className="w-4 h-4 mr-2" />
                          Refresh Page
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
      
                {/* Subtle Background Effect */}
                <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
                  <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-red-500/5 rounded-full blur-3xl animate-pulse"></div>
                  <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-red-500/3 rounded-full blur-3xl animate-pulse delay-1000"></div>
                </div>
              </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Incoming Payments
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
            currentUserAddress={session?.address as `0x${string}`}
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