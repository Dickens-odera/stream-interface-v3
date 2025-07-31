'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/StatsCard";
import { Progress } from "@/components/ui/progress";
import { DollarSign, TrendingUp, PieChart, Wallet, Clock } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Portfolio() {
  const router = useRouter();
  
  const portfolioData = [
    { token: "USDC", amount: "1,250.00", value: "$1,250.00", change: "+2.5%", positive: true, allocation: 45 },
    { token: "ETH", amount: "0.85", value: "$2,125.00", change: "+8.2%", positive: true, allocation: 35 },
    { token: "MATIC", amount: "5,000.00", value: "$675.00", change: "-1.2%", positive: false, allocation: 15 },
    { token: "AVAX", amount: "15.50", value: "$310.00", change: "+5.1%", positive: true, allocation: 5 }
  ];

  const totalValue = portfolioData.reduce((sum, token) => sum + parseFloat(token.value.replace('$', '').replace(',', '')), 0);

  return (
    <div className="relative min-h-screen">
      {/* Blurred Background Content */}
      <div className="absolute inset-0 blur-sm opacity-30 pointer-events-none">
        <div className="space-y-8 p-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Portfolio Overview
            </h1>
            <p className="text-muted-foreground">
              Track your token holdings and performance across all connected chains.
            </p>
          </div>

          {/* Portfolio Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard
              title="Total Portfolio Value"
              value={`$${totalValue.toLocaleString()}`}
              subtitle="All chains combined"
              icon={DollarSign}
              trend={{ value: "5.8%", positive: true }}
              gradient="primary"
            />
            <StatsCard
              title="Active Tokens"
              value="4"
              subtitle="Across 3 chains"
              icon={Wallet}
              gradient="cyan"
            />
            <StatsCard
              title="24h Performance"
              value="+$120.45"
              subtitle="Portfolio change"
              icon={TrendingUp}
              trend={{ value: "2.8%", positive: true }}
              gradient="orange"
            />
            <StatsCard
              title="Diversification"
              value="Good"
              subtitle="Risk distribution"
              icon={PieChart}
              gradient="secondary"
            />
          </div>

          {/* Chain Distribution */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-xl text-foreground">Chain Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-foreground font-medium">Base</span>
                    <span className="text-foreground">$2,100.00</span>
                  </div>
                  <Progress value={50} className="h-3 bg-muted/50" />
                  <p className="text-xs text-muted-foreground">50% of portfolio</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-foreground font-medium">Arbitrum</span>
                    <span className="text-foreground">$1,260.00</span>
                  </div>
                  <Progress value={30} className="h-3 bg-muted/50" />
                  <p className="text-xs text-muted-foreground">30% of portfolio</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-foreground font-medium">Optimism</span>
                    <span className="text-foreground">$840.00</span>
                  </div>
                  <Progress value={20} className="h-3 bg-muted/50" />
                  <p className="text-xs text-muted-foreground">20% of portfolio</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Token Holdings */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-foreground">Token Holdings</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {portfolioData.map((token, index) => (
                <Card key={index} className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold text-foreground">
                        {token.token}
                      </CardTitle>
                      <div className={`text-sm font-medium ${token.positive ? 'text-crypto-cyan' : 'text-destructive'}`}>
                        {token.change}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <button 
                          onClick={() => router.push(`/dashboard/portfolio/tokens/${token.token}`)}
                          className="text-left hover:text-primary transition-colors"
                        >
                          <p className="text-2xl font-bold text-foreground">{token.amount}</p>
                          <p className="text-sm text-muted-foreground">{token.value}</p>
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Allocation</p>
                        <p className="text-lg font-semibold text-foreground">{token.allocation}%</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Portfolio Weight</span>
                        <span className="text-foreground">{token.allocation}%</span>
                      </div>
                      <Progress 
                        value={token.allocation} 
                        className="h-2 bg-muted/50"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
        <div className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-md mx-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-primary/20 border border-primary/30">
              <PieChart className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Coming Soon
            </h1>
            <p className="text-xl text-foreground font-medium">
              Portfolio Overview
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We're working hard to bring you an amazing portfolio tracking experience. 
              Stay tuned for advanced analytics, real-time updates, and cross-chain insights.
            </p>
          </div>

          <div className="pt-4">
            <div className="flex justify-center space-x-2 mb-4">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-primary/30 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
            <p className="text-sm text-muted-foreground">
              Expected launch: Q2 2025
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}