"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Clock, Wallet, ArrowUpRightFromCircleIcon, ArrowUpRight, LucideNetwork } from "lucide-react";
import { useRouter } from "next/navigation";

interface StreamCardProps {
  id?: string;
  direction: "incoming" | "outgoing";
  tokenName: string;
  amount: string;
  recipient?: string;
  sender?: string;
  progress: number;
  timeRemaining: string;
  rate: string;
  chainIcon?: string;
  status: "active" | "completed" | "paused";
  chainName?: string;
}

export function StreamCard({
  id,
  direction,
  tokenName,
  amount,
  recipient,
  sender,
  progress,
  timeRemaining,
  rate,
  status,
  chainName
}: StreamCardProps) {

  const router = useRouter()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "completed": return "bg-crypto-orange";
      case "paused": return "bg-muted";
      default: return "bg-muted";
    }
  };

  const handleStreamClick = () => {
    router.push(`/dashboard/streams/${direction}/${parseInt(id as string)}`);
  };

  const address = direction === "incoming" ? sender : recipient;

  return (
    <Card
      onClick={() => handleStreamClick} 
      className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-card group cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">
              {tokenName}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {direction === "incoming" ? "From" : "To"}: {address?.slice(0, 6)}...{address?.slice(-4)}
            </p>
          </div>
          <Badge 
            variant="secondary" 
            className={`${getStatusColor(status)} text-white px-2 py-1 text-xs`}
          >
            {status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Amount and Rate */}
        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-bold text-foreground">{amount}</p>
            <p className="text-sm text-muted-foreground">{rate} per second</p>
          </div>
          <div className={`p-2 rounded-lg ${direction === "incoming" ? "bg-crypto-cyan/20" : "bg-crypto-orange/20"}`}>
            <ArrowUpRight className={`w-5 h-5 ${direction === "incoming" ? "text-crypto-cyan" : "text-crypto-orange"} ${direction === "incoming" ? "rotate-225" : ""}`} />
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="text-foreground">{progress}%</span>
          </div>
          <Progress 
            value={progress} 
            className="h-2 bg-muted/50"
          />
          
          {/* Stream flow animation */}
          {status === "active" && (
            <div className="relative h-1 bg-muted/20 rounded-full overflow-hidden">
              <div className="absolute inset-y-0 w-4 bg-gradient-primary animate-stream-flow rounded-full"></div>
            </div>
          )}
        </div>

        {/* Time and Details */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{`${timeRemaining} ${status === "completed" ? "":"remaining"}`}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <LucideNetwork className="w-4 h-4" />
            <span>{chainName}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}