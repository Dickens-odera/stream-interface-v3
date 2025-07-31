'use client'

import { useEffect, useState } from "react";
import { StreamList } from "@/components/StreamList";
import { StatsCard } from "@/components/StatsCard";
import { ArrowDownToLine, DollarSign, Clock, Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { getIncomingStreams, getOutgoingStreams, IncomingStreamData } from "@/graphql/stream";
import { useChainId,useAccount } from "wagmi";
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'
import { fetchStreamsFromApiByChain } from "@/app/actions/streams";
import { StreamApiData } from "@/helpers/stream";

export default function IncomingStreams() {
  const router = useRouter();
  const chainId = useChainId()
  const {address} = useAccount();
  
  const [incomingStreamData, setIncomingStreamData] = useState<IncomingStreamData[]>([])

  const getIncomingStreamsData = async() =>{
      if(!chainId || !address) return;

      const streams = await getIncomingStreams(chainId, address as `0x${string}`)
      setIncomingStreamData(streams)
  }

  useEffect(()=>{
    getIncomingStreamsData();
  },[chainId, address])

  const getStreamApiData = async() =>{
    return fetchStreamsFromApiByChain(address as `0x${string}`, chainId, "incoming")
  }

  const queryClient = useQueryClient()

  const {
    data: streamApiData, 
    isError, 
    isPending, 
    isLoading, 
    isSuccess
  } = useQuery({
    queryKey: ['incomingStreamsData'],
    queryFn: getStreamApiData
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

  const incomingStreams = [
    {
      id: "1",
      direction: "incoming" as const,
      tokenName: "USDC",
      amount: "1,250.00",
      sender: "0x742d35cc6abf4f1a...",
      progress: 65,
      timeRemaining: "2h 15m",
      rate: "0.05",
      status: "active" as const,
      chain: "base",
      createdAt: "2024-01-15",
      chainName: "Base"
    },
    {
      id: "2",
      direction: "incoming" as const,
      tokenName: "USDT",
      amount: "5,000.00",
      sender: "0x1a2b3c4d5e6f7g8...",
      progress: 100,
      timeRemaining: "Completed",
      rate: "2.5",
      status: "completed" as const,
      chain: "arbitrum",
      createdAt: "2024-01-14",
      chainName: "Arbitrum"
    },
    {
      id: "3",
      direction: "incoming" as const,
      tokenName: "WETH",
      amount: "0.85",
      sender: "0x9f8e7d6c5b4a3g2...",
      progress: 25,
      timeRemaining: "6h 30m",
      rate: "0.0001",
      status: "active" as const,
      chain: "linea",
      createdAt: "2024-01-16",
      chainName: "Linea"
    },
    {
      id: "4",
      direction: "incoming" as const,
      tokenName: "FOXY",
      amount: "150.00",
      sender: "0x3g2h1i0j9k8l7m6...",
      progress: 45,
      timeRemaining: "4h 20m",
      rate: "0.02",
      status: "active" as const,
      chain: "linea",
      createdAt: "2024-01-13",
      chainName: "Linea"
    }
  ];

  const handleStreamClick = (stream: typeof incomingStreams[0]) => {
    router.push(`/dashboard/streams/incoming/${stream.id}`);
  };

  return (
      <>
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

            {/* Stats for incoming streams */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatsCard
                title="Total Incoming Value"
                value="$8,450"
                subtitle="Currently streaming"
                icon={DollarSign}
                gradient="cyan"
              />
              <StatsCard
                title="Active Incoming"
                value="3"
                subtitle="Currently receiving"
                icon={ArrowDownToLine}
                gradient="primary"
              />
              <StatsCard
                title="Avg. Stream Duration"
                value="4.2h"
                subtitle="Estimated completion"
                icon={Clock}
                gradient="secondary"
              />
            </div>

          {
            isLoading ? (
              <>
                  <div className="text-center py-12">
                    <Loader className="w-12 h-12 text-muted-foreground mx-auto mb-4 animate-spin" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Loading...</h3>
                    <p className="text-muted-foreground">Hang in tight, fetching your streams.</p>
                  </div>
              </>
            ):(
                  <StreamList 
                      streams={streamApiData as StreamApiData[]} 
                      title="Your Incoming Streams"
                  />
            )
          }
            
            {/* Stream Management Actions */}
            {/* <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
              <h3 className="text-xl font-semibold text-foreground mb-4">Stream Management</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="bg-crypto-cyan hover:opacity-90 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 hover:shadow-glow">
                  Withdraw Available Tokens
                </button>
                <button className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-3 px-6 rounded-lg border border-border/50 transition-all duration-300">
                  Set Auto-Withdraw
                </button>
              </div>
            </div> */}
          </div>
    </>
  );
}