"use client"

import { useState } from "react";
import { StreamCard } from "@/components/StreamCard";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { ChainProps, SUPPORTED_CHAINS } from "@/lib/constants/chains";
import Image from "next/image"
import {StreamApiData} from "@/helpers/stream"
import { EnhancedStreamCard } from "@/components/EnhancedStreamCard"
import { StreamCardV2 } from "@/components/StreamCardV2"
import { StreamCardV3 } from "@/components/StreamCardV3"

export interface Stream {
  id?: string;
  direction: "incoming" | "outgoing";
  tokenName: string;
  amount: string;
  sender?: string;
  recipient?: string;
  progress: number;
  timeRemaining: string;
  rate: string;
  status: "active" | "completed" | "paused";
  chain?: string;
  createdAt?: string;
}

interface StreamListProps {
  streams: StreamApiData[];
  title: string;
  streamType?: "incoming" | "outgoing" | "all"; 
  currentUserAddress?: string;
  shouldAddStreamTypeFilter?: boolean;
  isPartiallyLoading?: {
    outgoing: boolean;
    incoming: boolean;
    hasData: boolean;
  };
}

export function StreamList({ 
  streams, 
  title, 
  streamType = "all", 
  currentUserAddress, 
  shouldAddStreamTypeFilter = false,
  isPartiallyLoading
}: StreamListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterChain, setFilterChain] = useState("all");
  const [filterStreamType, setFilterStreamType] = useState("all");
  const [sortBy, setSortBy] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  const itemsPerPage = 6;

  // Filter streams
  const filteredStreams = streams.filter(stream => {
    const chain = SUPPORTED_CHAINS.find((chain) => chain.id == stream.chainId)

    const matchesSearch = 
      stream.tokenSymbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (stream.sender && stream.sender.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (stream.recipient && stream.recipient.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === "all" || stream.status.toLowerCase() === filterStatus.toLowerCase();
    const matchesChain = filterChain === "all" || chain?.alias?.toLowerCase() as string === filterChain;
    
    // Stream type filtering logic
    let matchesStreamType = true;
    if (filterStreamType !== "all" && currentUserAddress) {
      if (filterStreamType === "incoming") {
        matchesStreamType = stream.recipient.toLowerCase() === currentUserAddress.toLowerCase();
      } else if (filterStreamType === "outgoing") {
        matchesStreamType = stream.sender.toLowerCase() === currentUserAddress.toLowerCase();
      }
    }
    
    return matchesSearch && matchesStatus && matchesChain && matchesStreamType;
  });

  // Sort streams
  const sortedStreams = [...filteredStreams].sort((a, b) => {
    let aValue: any = a[sortBy as keyof StreamApiData];
    let bValue: any = b[sortBy as keyof StreamApiData];
    
    if (sortBy === "deposit") {
      aValue = parseFloat(a.deposit.toString().replace(/,/g, ""));
      bValue = parseFloat(b.deposit.toString().replace(/,/g, ""));
    }
    
    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Paginate streams
  const totalPages = Math.ceil(sortedStreams.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStreams = sortedStreams.slice(startIndex, startIndex + itemsPerPage);
  
  const supportedChains = SUPPORTED_CHAINS.filter((chain: ChainProps) => chain.isActive == true).map((chain) => chain.name)

  const chains = ["Base", "Linea", "Celo", "Arbitrum", "Optimism", "Avalanche"];

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <div className={`grid grid-cols-1 md:grid-cols-2 ${shouldAddStreamTypeFilter ? "lg:grid-cols-6":"lg:grid-cols-5"} gap-4`}>
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by token, address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-muted/20 border-border/50"
            />
          </div>

          {/* Stream Type Filter */}
          {
            shouldAddStreamTypeFilter && (
              <Select value={filterStreamType} onValueChange={setFilterStreamType}>
                <SelectTrigger className="bg-muted/20 border-border/50">
                  <SelectValue placeholder="Stream type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="incoming">Incoming</SelectItem>
                  <SelectItem value="outgoing">Outgoing</SelectItem>
                </SelectContent>
              </Select>
            )
          }

          {/* Status Filter */}
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="bg-muted/20 border-border/50">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="streaming">Active</SelectItem>
              <SelectItem value="ended">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          {/* Chain Filter */}
          <Select value={filterChain} onValueChange={setFilterChain}>
            <SelectTrigger className="bg-muted/20 border-border/50">
              <SelectValue placeholder="Filter by chain" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Chains</SelectItem>
                    {
                      SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) =>(
                        <SelectItem key={chain.id} value={chain?.alias as string}>
                          <div className="flex flex-row items-start gap-2">
                            <Image 
                                src={chain.logoUri as string} 
                                alt="chainLogo" 
                                width={25} 
                                height={25} 
                                className="rounded-full"
                            />
                              {chain.name}
                          </div>
                        </SelectItem>
                      ))
                    }
            </SelectContent>
          </Select>

          {/* Sort */}
          <div className="flex gap-2">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-muted/20 border-border/50">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="timestamp">Date</SelectItem>
                <SelectItem value="deposit">Amount</SelectItem>
                <SelectItem value="tokenSymbol">Token</SelectItem>
                <SelectItem value="streamedPercentage">Progress</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="bg-muted/20 border-border/50"
            >
              <ArrowUpDown className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Results Info */}
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedStreams.length)} of {sortedStreams.length} streams
          </span>
          {(searchTerm || filterStatus !== "all" || filterChain !== "all" || filterStreamType !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm("");
                setFilterStatus("all");
                setFilterChain("all");
                setFilterStreamType("all");
                setCurrentPage(1);
              }}
              className="text-crypto-cyan hover:text-crypto-cyan/80"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Streams Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
        {paginatedStreams.map((stream, index) => (
          <div key={stream.timestamp || index} 
            //className="cursor-pointer"
          >
            {/* <StreamCard {...stream} /> */}
            <EnhancedStreamCard {...stream} />
            {/* <StreamCardV2 { ...stream} /> */}
           {/* <StreamCardV3 {...stream}/> */}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {paginatedStreams.length === 0 && (
        <div className="text-center py-12">
          <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {isPartiallyLoading?.outgoing || isPartiallyLoading?.incoming 
              ? "Loading streams..." 
              : "No streams found"
            }
          </h3>
          <p className="text-muted-foreground">
            {isPartiallyLoading?.outgoing || isPartiallyLoading?.incoming 
              ? "Please wait while we fetch your stream data"
              : searchTerm || filterStatus !== "all" || filterChain !== "all" || filterStreamType !== "all"
                ? "Try adjusting your filters or search terms"
                : "No streams available"
            }
          </p>
          {isPartiallyLoading?.outgoing || isPartiallyLoading?.incoming && (
            <div className="mt-4 flex justify-center">
              <div className="animate-spin w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="bg-muted/20 border-border/50"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="icon"
                onClick={() => setCurrentPage(page)}
                className={`w-10 h-10 ${
                  currentPage === page 
                    ? "bg-gradient-primary text-white" 
                    : "bg-muted/20 border-border/50"
                }`}
              >
                {page}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="bg-muted/20 border-border/50"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}