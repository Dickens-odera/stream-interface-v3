'use client';

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsCard } from "@/components/StatsCard";
import { 
  TrendingUp, 
  DollarSign, 
  Zap, 
  Shield, 
  Target,
  Activity,
  Clock,
  Wallet,
  ArrowRight,
  BarChart3,
  Rocket,
  PiggyBankIcon
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Staking() {
  const { toast } = useToast();
  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState("");
  const [selectedPool, setSelectedPool] = useState(0);

  const stakingStats = {
    totalStaked: 125000,
    apy: 18.5,
    rewards: 2145.75,
    stakingPeriod: 30, // days
  };

  const stakingPools = [
    {
      name: "AJP Core Pool",
      apy: 18.5,
      totalStaked: "1.2M",
      minStake: 100,
      lockPeriod: "30 days",
      rewards: "Daily",
      status: "Active"
    },
    {
      name: "AJP Premium Pool",
      apy: 25.0,
      totalStaked: "850K",
      minStake: 1000,
      lockPeriod: "90 days", 
      rewards: "Daily",
      status: "Active"
    },
    {
      name: "AJP Genesis Pool",
      apy: 32.5,
      totalStaked: "450K",
      minStake: 5000,
      lockPeriod: "180 days",
      rewards: "Daily",
      status: "Premium"
    }
  ];

  const stakingHistory = [
    { action: "Stake", amount: "1,000 AJP", date: "2024-01-15", status: "Completed" },
    { action: "Claim", amount: "25.5 AJP", date: "2024-01-14", status: "Completed" },
    { action: "Stake", amount: "500 AJP", date: "2024-01-10", status: "Completed" },
    { action: "Claim", amount: "18.2 AJP", date: "2024-01-09", status: "Completed" },
  ];

  const handleStake = () => {
    if (!stakeAmount) return;
    toast({
      title: "Staking Transaction Initiated",
      description: `Staking ${stakeAmount} AJP tokens...`,
    });
    setStakeAmount("");
  };

  const handleUnstake = () => {
    if (!unstakeAmount) return;
    toast({
      title: "Unstaking Transaction Initiated", 
      description: `Unstaking ${unstakeAmount} AJP tokens...`,
    });
    setUnstakeAmount("");
  };

  return (
    <div className="relative min-h-screen">
      {/* Blurred Background Content */}
      <div className="absolute inset-0 blur-sm opacity-30 pointer-events-none">
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  AJP Staking
                </h1>
                <p className="text-muted-foreground">
                  Stake AJP tokens and earn rewards.
                </p>
              </div>
            </div>
          </div>

          {/* Staking Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard
              title="Total Staked"
              value={`${stakingStats.totalStaked.toLocaleString()} AJP`}
              subtitle="Your stake balance"
              icon={DollarSign}
              trend={{ value: "12.5%", positive: true }}
              gradient="primary"
            />
            <StatsCard
              title="Current APY"
              value={`${stakingStats.apy}%`}
              subtitle="Annual percentage yield"
              icon={TrendingUp}
              gradient="cyan"
            />
            <StatsCard
              title="Pending Rewards"
              value={`${stakingStats.rewards} AJP`}
              subtitle="Ready to claim"
              icon={Target}
              trend={{ value: "5.2 AJP", positive: true }}
              gradient="orange"
            />
            <StatsCard
              title="Staking Period"
              value={`${stakingStats.stakingPeriod} Days`}
              subtitle="Lock duration"
              icon={Clock}
              gradient="secondary"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Staking Interface */}
            <div className="xl:col-span-2 space-y-6">
              <Card className="bg-gradient-cosmic border-border/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Staking Operations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="stake" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 bg-muted/20">
                      <TabsTrigger value="stake" className="data-[state=active]:bg-gradient-primary data-[state=active]:text-white">
                        Stake
                      </TabsTrigger>
                      <TabsTrigger value="unstake" className="data-[state=active]:bg-gradient-primary data-[state=active]:text-white">
                        Unstake
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="stake" className="space-y-4">
                      <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Available Balance:</span>
                          <span className="text-foreground font-mono">10,500 AJP</span>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Amount to Stake</label>
                          <div className="relative">
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={stakeAmount}
                              onChange={(e) => setStakeAmount(e.target.value)}
                              className="bg-muted/20 border-border/50 pr-16"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                              AJP
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setStakeAmount("1000")}
                            className="border-border/50 hover:bg-muted/20"
                          >
                            1K
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setStakeAmount("5000")}
                            className="border-border/50 hover:bg-muted/20"
                          >
                            5K
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => setStakeAmount("10500")}
                            className="border-border/50 hover:bg-muted/20"
                          >
                            Max
                          </Button>
                        </div>

                        {/* Pool Selection */}
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Select Staking Pool</label>
                          <div className="grid grid-cols-1 gap-2">
                            {stakingPools.map((pool, index) => (
                              <div 
                                key={index}
                                onClick={() => setSelectedPool(index)}
                                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                  selectedPool === index 
                                    ? 'border-crypto-cyan bg-crypto-cyan/10' 
                                    : 'border-border/50 hover:border-border hover:bg-muted/20'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <div className="font-medium text-foreground">{pool.name}</div>
                                    <div className="text-sm text-muted-foreground">
                                      Min: {pool.minStake} AJP • {pool.lockPeriod}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-lg font-bold text-crypto-cyan">{pool.apy}% APY</div>
                                    <Badge variant={pool.status === "Premium" ? "default" : "secondary"} className="text-xs">
                                      {pool.status}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-muted/20 p-4 rounded-lg space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Selected Pool:</span>
                            <span className="text-foreground font-medium">{stakingPools[selectedPool].name}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Estimated Daily Rewards:</span>
                            <span className="text-crypto-cyan font-mono">
                              {stakeAmount ? (parseFloat(stakeAmount) * stakingPools[selectedPool].apy / 365 / 100).toFixed(2) : "0.00"} AJP
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Lock Period:</span>
                            <span className="text-foreground">{stakingPools[selectedPool].lockPeriod}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Minimum Stake:</span>
                            <span className="text-foreground">{stakingPools[selectedPool].minStake} AJP</span>
                          </div>
                        </div>

                        <Button 
                          onClick={handleStake}
                          className="w-full bg-gradient-primary hover:opacity-90 text-white font-medium"
                          disabled={!stakeAmount || parseFloat(stakeAmount) < stakingPools[selectedPool].minStake}
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Stake in {stakingPools[selectedPool].name}
                        </Button>
                        
                        {stakeAmount && parseFloat(stakeAmount) < stakingPools[selectedPool].minStake && (
                          <p className="text-sm text-destructive text-center">
                            Minimum stake amount is {stakingPools[selectedPool].minStake} AJP
                          </p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="unstake" className="space-y-4">
                      <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Staked Balance:</span>
                          <span className="text-foreground font-mono">{stakingStats.totalStaked.toLocaleString()} AJP</span>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Amount to Unstake</label>
                          <div className="relative">
                            <Input
                              type="number"
                              placeholder="0.00"
                              value={unstakeAmount}
                              onChange={(e) => setUnstakeAmount(e.target.value)}
                              className="bg-muted/20 border-border/50 pr-16"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                              AJP
                            </div>
                          </div>
                        </div>

                        <div className="bg-destructive/10 border border-destructive/20 p-4 rounded-lg">
                          <p className="text-sm text-destructive">
                            ⚠️ Early unstaking before lock period expires will incur a 5% penalty fee.
                          </p>
                        </div>

                        <Button 
                          onClick={handleUnstake}
                          variant="destructive"
                          className="w-full"
                          disabled={!unstakeAmount}
                        >
                          <ArrowRight className="w-4 h-4 mr-2" />
                          Unstake Tokens
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Staking Pools */}
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Available Staking Pools
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stakingPools.map((pool, index) => (
                      <div key={index} className="bg-muted/20 rounded-lg p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-foreground">{pool.name}</h3>
                            <Badge variant={pool.status === "Premium" ? "default" : "secondary"}>
                              {pool.status}
                            </Badge>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-crypto-cyan">{pool.apy}% APY</div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Total Staked:</span>
                            <div className="font-mono text-foreground">{pool.totalStaked}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Min Stake:</span>
                            <div className="font-mono text-foreground">{pool.minStake} AJP</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Lock Period:</span>
                            <div className="text-foreground">{pool.lockPeriod}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Rewards:</span>
                            <div className="text-foreground">{pool.rewards}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Sidebar */}
            <div className="space-y-6">
              {/* Portfolio Allocation */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Staking Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Value Locked</span>
                      <span className="font-mono text-foreground">$2.5M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Your Share</span>
                      <span className="font-mono text-crypto-cyan">5.2%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Protocol APY</span>
                      <span className="font-mono text-crypto-orange">18.5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Earned This Month</span>
                      <span className="font-mono text-crypto-cyan">+342.5 AJP</span>
                    </div>
                  </div>
                  
                  <Button className="w-full bg-gradient-secondary hover:opacity-90 text-white">
                    <Wallet className="w-4 h-4 mr-2" />
                    Claim Rewards
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stakingHistory.map((entry, index) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                        <div>
                          <div className="font-medium text-foreground">{entry.action}</div>
                          <div className="text-sm text-muted-foreground">{entry.date}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm text-foreground">{entry.amount}</div>
                          <Badge variant="outline" className="text-xs">
                            {entry.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
        <div className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-lg mx-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-primary/20 border border-primary/30">
              <PiggyBankIcon className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Coming Soon
            </h1>
            <p className="text-xl text-foreground font-medium">
              AJP Staking
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our advanced staking feature will go live after the successful completion of the 
              <span className="font-semibold text-crypto-cyan"> AJP Token Generation Event (TGE)</span>. 
              Get ready to earn rewards with multiple staking pools, flexible lock periods, and 
              competitive APY rates.
            </p>
          </div>

          <div className="bg-gradient-primary/10 border border-primary/30 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <span className="font-semibold text-primary">Post-TGE Features</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <div className="font-bold text-crypto-cyan text-lg">18.5%</div>
                <div className="text-muted-foreground">Base APY</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-crypto-orange text-lg">32.5%</div>
                <div className="text-muted-foreground">Max APY</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-crypto-cyan text-lg">3</div>
                <div className="text-muted-foreground">Pool Tiers</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-crypto-orange text-lg">Daily</div>
                <div className="text-muted-foreground">Rewards</div>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <div className="flex justify-center space-x-2 mb-4">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-primary/30 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
            <p className="text-sm text-muted-foreground">
              Launch: <span className="font-semibold text-crypto-cyan">Post-TGE Success</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}