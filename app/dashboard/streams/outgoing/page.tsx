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

export default function OutgoingStreams() {
  const router = useRouter();
  const chainId = useChainId()
  const {address} = useAccount();

  const [outgoingStreamData, setOutgoingStreamData] = useState<IncomingStreamData[]>([])

  const getOutgoingStreamsData = async() =>{
      if(!chainId || !address) return;
  
        const streams = await getOutgoingStreams(chainId, address as `0x${string}`)
        setOutgoingStreamData(streams)
  }

  useEffect(()=>{
    //getOutgoingStreamsData();
  },[chainId, address])

  const getOutgoingStreamApiData = async() =>{
      const chainIds = SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) => chain.id)
      return fetchStreamsFromApiByChains(address as `0x${string}`, chainIds, "outgoing")
      //return fetchStreamsFromApiByChain(address as `0x${string}`, chainId, "outgoing")
  }
  
  const queryClient = useQueryClient()
  
  const {
    data: streamApiData, 
    isError, 
    isPending, 
    isLoading, 
    isSuccess
  } = useQuery({
    queryKey: ['outgoingStreams'],
    queryFn: getOutgoingStreamApiData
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

  const uniqueRecipientCount = useMemo((): string => {
    if (!streamApiData?.length) return "0";
    
    const uniqueRecipients = new Set(streamApiData.map(stream => stream.recipient));
    return uniqueRecipients.size.toString();
  }, [streamApiData]);

  const outgoingStreams = [
    {
      id: "5",
      direction: "outgoing" as const,
      tokenName: "ETH",
      amount: "2.5",
      recipient: "0x8c23b96f2d123ac...",
      progress: 90,
      timeRemaining: "30m",
      rate: "0.001",
      status: "active" as const,
      chain: "base",
      createdAt: "2024-01-15",
      chainName: "Linea"
    },
    {
      id: "6", 
      direction: "outgoing" as const,
      tokenName: "USDC",
      amount: "800.00",
      recipient: "0x4f5g6h7i8j9k0l1...",
      progress: 55,
      timeRemaining: "1h 45m",
      rate: "0.25",
      status: "active" as const,
      chain: "linea", 
      createdAt: "2024-01-16", 
      chainName: "Linea"
    },
    {
      id: "7", 
      direction: "outgoing" as const,
      tokenName: "FOXY",
      amount: "2,000.00",
      recipient: "0x2m3n4o5p6q7r8s9...",
      progress: 100,
      timeRemaining: "Completed",
      rate: "5.0",
      status: "completed" as const,
      chain: "linea",
      createdAt: "2024-01-14",
      chainName: "Linea"
    }
  ];

  const handleCreateNewStream = () => {
    router.push('/dashboard/streams/create');
  };

  if(isLoading){
      return (
        <>
          <StreamsShimmerLoader 
            isDashboardShimmer={false} 
            title={"Outgoing Streams"} 
            description={"Manage and monitor tokens you're streaming to recipients."} 
          />
        </>
      )
  }

  return (
    <>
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

      {/* Stats for outgoing streams */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Total Outgoing Value"
          value="$4,300"
          subtitle="Currently streaming"
          icon={DollarSign}
          gradient="orange"
        />
        <StatsCard
          title="Active Outgoing"
          value={streamApiData?.length.toString() as string}
          subtitle="Currently sending"
          icon={ArrowUpFromLine}
          gradient="primary"
        />
        <StatsCard
          title="Recipients"
          value={uniqueRecipientCount}
          subtitle="Unique addresses"
          icon={Users}
          gradient="secondary"
        />
      </div>

      {/* Stream Control Actions */}
      {/* <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <h3 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={handleCreateNewStream} 
            className="bg-crypto-orange hover:opacity-90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-glow"
          >
            Create New Stream
          </button>
          <button className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
            Pause All Streams
          </button>
          <button className="bg-destructive/20 hover:bg-destructive/30 text-destructive font-medium py-3 px-6 rounded-lg border border-destructive/50 transition-all duration-300">
            Cancel Stream
          </button>
        </div>
      </div> */}

      {/* Streams Grid */}
      <div className="space-y-6">
        {/* <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">Your Outgoing Streams</h2>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-crypto-orange rounded-full animate-pulse-glow"></div>
            <span className="text-sm text-muted-foreground">Live Updates</span>
          </div>
        </div> */}

        <StreamList 
          streams={streamApiData as StreamApiData[]} 
          title="Your Outgoing Streams"
          currentUserAddress={address as `0x${string}` }
          shouldAddStreamTypeFilter={false}
        />
        
      </div>
    </div>
    </>
  );
}