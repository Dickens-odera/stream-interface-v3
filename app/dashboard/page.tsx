'use client'

import { ArrowDownToLine, ArrowUpFromLine, DollarSign, Activity, TrendingUp } from "lucide-react";
import { StatsCard } from "@/components/StatsCard";
import { StreamCard } from "@/components/StreamCard";
import Link from "next/link"
import { BigNumber } from "@ethersproject/bignumber";

export default function DashboardHome() {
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
        <StatsCard
          title="Total Value Locked"
          value="$12,750"
          subtitle="Across all chains"
          icon={DollarSign}
          trend={{ value: "12.5%", positive: true }}
          gradient="primary"
        />
        <StatsCard
          title="Active Streams"
          value="12"
          subtitle="Currently flowing"
          icon={Activity}
          gradient="cyan"
        />
        <StatsCard
          title="Incoming Streams"
          value="5"
          subtitle="Receiving tokens"
          icon={ArrowDownToLine}
          gradient="secondary"
        />
        <StatsCard
          title="Monthly Volume"
          value="$24.5K"
          subtitle="This month"
          icon={TrendingUp}
          trend={{ value: "8.2%", positive: true }}
          gradient="orange"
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

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">Recent Streams</h2>
          <div className="text-sm text-muted-foreground">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {recentStreams.map((stream, index) => (
            <StreamCard key={index} {...stream} />
          ))}
        </div>
      </div>
    </div>
  );
}