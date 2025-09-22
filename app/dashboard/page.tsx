'use client'

import { 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  ArrowUpToLine,
  AlertTriangle,
  RefreshCw,
  Wifi,
  CheckCircle,
  UserPlus,
  Loader2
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth";
import { useReferralDetection } from "@/hooks/useReferralDetection";
import { useReferrals } from "@/hooks/useReferrals";
import { Suspense } from "react"

export default function DashboardHome() {
  const {address: userAddress} = useAccount()
  const [loadingNotifications, setLoadingNotifications] = useState<string[]>([]);
  const {session, isAuthenticated} = useAuth()

  // Referral system hooks
  const { isProcessingReferral, referralProcessed } = useReferralDetection();
  const { referralData, loading: referralLoading, error: referralError } = useReferrals();

  const queryClient = useQueryClient()

  const getStreamApiData = async() =>{
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(session?.address as `0x${string}`, chainIds, "outgoing")
  }

  const getIncomingStreamApiData = async() =>{
    const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
    return fetchStreamsFromApiByChains(session?.address as `0x${string}`, chainIds, "incoming")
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
    enabled: !!session?.address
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
      enabled: !!session?.address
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
    session?.address as string
  );

  useEffect(() => {
    const notifications = [];
    if (isLoading) notifications.push("Loading outgoing streams...");
    if (incomingStreamLoading) notifications.push("Loading incoming streams...");
    if (isPricesLoading) notifications.push("Fetching USD prices...");
    if (isProcessingReferral) notifications.push("Processing referral...");
    setLoadingNotifications(notifications);
  }, [isLoading, incomingStreamLoading, isPricesLoading, isProcessingReferral]);

  // Enhanced dashboard title with referral info
  const getDashboardTitle = () => {
    return (
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Welcome to Your Dashboard
        </h1>
        <p className="text-muted-foreground">
          Monitor your token streams, portfolio, and stream new payments across multiple chains.
        </p>
      </div>
    );
  };

  if (shouldShowMainLoader) {
      return(
        <DashboardShimmerLoader 
          isDashboardShimmer={true} 
          title={"Welcome to Your Dashboard"} 
          description={"Monitor your token streams, portfolio, and stream new payments across multiple chains."} 
          loadingText="Loading dashboard data..."
        />
      )
  }

  if (shouldShowError) {
      return (
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Welcome to Your Dashboard
            </h1>
            <p className="text-muted-foreground">
              Monitor your token streams, portfolio, and stream new payments across multiple chains.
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
                    We encountered an error while loading your streamed payments. Please try again or refresh the page.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button 
                    onClick={() => {
                      queryClient.invalidateQueries({ queryKey: ['outgoingStreams'] });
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
    <>
      <Suspense>
            <div className="space-y-8">
      {getDashboardTitle()}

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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link href={"/dashboard/streams/create"} className="bg-gradient-primary hover:opacity-90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-glow">
            Create New Payment
          </Link>
          <Link href={"/dashboard/streams/outgoing"} className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            My Payments
          </Link>
           <Link 
              href={"/dashboard/presale"} 
              className="bg-muted/20 hover:bg-muted/30 inline-flex gap-2 justify-start items-center backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300"
            >
              <span className="relative flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                <span className="relative inline-flex h-4 w-4 rounded-full bg-green-500" />
              </span>
            Join $AJP Presale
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
          
          <StreamList 
            streams={combinedStreams} 
            title="All Streams"
            currentUserAddress={session?.address as `0x${string}`}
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
      </Suspense>
    </>

  );
}