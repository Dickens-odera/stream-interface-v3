"use client"; 

import { useState } from "react";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, DollarSign, Gift, Share2, Copy, CheckCircle, Trophy, TrendingUp, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Referral {
  id: string;
  address: string;
  joinedAt: string;
  totalStreamed: string;
  commission: string;
  status: "active" | "pending";
  tier: "bronze" | "silver" | "gold" | "platinum";
}

export default function UserReferralWithOverlay() {
  const { toast } = useToast();

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL!

  if(!APP_URL) return;

  const generateReferralCode = () => {
    const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    let result = 'user_';
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  };

  const getReferralCode = () => {
    const existingCode = localStorage.getItem('referralCode');
    
    if (existingCode) {
      return existingCode;
    }
    
    const newCode = generateReferralCode();
    localStorage.setItem('referralCode', newCode);
    return newCode;
  };

  const [referralCode] = useState(() => getReferralCode());
  const [referralLink] = useState(`${APP_URL}/dashboard?ref=${referralCode}`);

  const referrals: Referral[] = [
    {
      id: "1",
      address: "0x742d35cc6abf4f1a...",
      joinedAt: "2024-01-15",
      totalStreamed: "2,500.00",
      commission: "25.00",
      status: "active",
      tier: "gold",
    },
    {
      id: "2",
      address: "0x8c23b96f2d123ac...",
      joinedAt: "2024-01-20",
      totalStreamed: "1,200.00",
      commission: "12.00",
      status: "active",
      tier: "silver",
    },
    {
      id: "3",
      address: "0x4f5g6h7i8j9k0l1...",
      joinedAt: "2024-01-25",
      totalStreamed: "500.00",
      commission: "5.00",
      status: "pending",
      tier: "bronze",
    },
  ];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case "platinum":
        return <Trophy className="w-4 h-4 text-purple-400" />;
      case "gold":
        return <Trophy className="w-4 h-4 text-yellow-400" />;
      case "silver":
        return <Star className="w-4 h-4 text-gray-400" />;
      default:
        return <Star className="w-4 h-4 text-orange-400" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case "platinum":
        return "bg-purple-500/20 text-purple-400 border-purple-500/50";
      case "gold":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "silver":
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
      default:
        return "bg-orange-500/20 text-orange-400 border-orange-500/50";
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* Blurred Background Content */}
      <div className="absolute inset-0 blur-sm opacity-30 pointer-events-none">
        <div className="space-y-8 p-6">
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Referral Program
            </h1>
            <p className="text-muted-foreground">
              Earn rewards by referring new users to Ajira Pay's token streaming platform.
            </p>
          </div>
                
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard
              title="Total Referrals"
              value="12"
              subtitle="Active users"
              icon={Users}
              gradient="primary"
            />
            <StatsCard
              title="Total Earned"
              value="$145.50"
              subtitle="Commission earned"
              icon={DollarSign}
              gradient="cyan"
            />
            <StatsCard
              title="This Month"
              value="$42.00"
              subtitle="Recent earnings"
              icon={TrendingUp}
              gradient="orange"
            />
            <StatsCard
              title="Conversion Rate"
              value="8.5%"
              subtitle="Signup rate"
              icon={Trophy}
              gradient="secondary"
            />
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-muted/20">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="referrals">My Referrals</TabsTrigger>
              <TabsTrigger value="rewards">Rewards</TabsTrigger>
              <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Share2 className="w-5 h-5 text-crypto-cyan" />
                      Your Referral Link
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input value={referralLink} readOnly className="bg-muted/20 border-border/50" />
                      <Button
                        onClick={() => copyToClipboard(referralLink, "Referral link")}
                        className="bg-crypto-cyan hover:opacity-90"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1 bg-gradient-primary">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share Link
                      </Button>
                      <Button variant="outline" className="bg-muted/20 border-border/50">
                        Generate QR
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Gift className="w-5 h-5 text-crypto-orange" />
                      Your Referral Code
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={referralCode}
                        readOnly
                        className="bg-muted/20 border-border/50 font-mono text-lg"
                      />
                      <Button
                        onClick={() => copyToClipboard(referralCode, "Referral code")}
                        className="bg-crypto-orange hover:opacity-90"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Share this code for users to enter during signup
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle>Commission Tiers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <Star className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                      <h3 className="font-semibold text-orange-400">Bronze</h3>
                      <p className="text-sm text-muted-foreground">0-5 referrals</p>
                      <p className="text-xl font-bold text-orange-400">1%</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-gray-500/10 border border-gray-500/20">
                      <Star className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <h3 className="font-semibold text-gray-400">Silver</h3>
                      <p className="text-sm text-muted-foreground">6-15 referrals</p>
                      <p className="text-xl font-bold text-gray-400">1.5%</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                      <h3 className="font-semibold text-yellow-400">Gold</h3>
                      <p className="text-sm text-muted-foreground">16-30 referrals</p>
                      <p className="text-xl font-bold text-yellow-400">2%</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                      <Trophy className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                      <h3 className="font-semibold text-purple-400">Platinum</h3>
                      <p className="text-sm text-muted-foreground">30+ referrals</p>
                      <p className="text-xl font-bold text-purple-400">2.5%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="referrals" className="space-y-6">
              <div className="space-y-4">
                {referrals.map((referral) => (
                  <Card key={referral.id} className="bg-gradient-cosmic border-border/50">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-mono text-sm">{referral.address}</p>
                              <Badge className={getTierColor(referral.tier)}>
                                {getTierIcon(referral.tier)}
                                {referral.tier}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Joined {new Date(referral.joinedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">${referral.commission}</p>
                          <p className="text-sm text-muted-foreground">
                            from ${referral.totalStreamed} streamed
                          </p>
                          <Badge variant={referral.status === "active" ? "default" : "secondary"}>
                            {referral.status === "active" ? <CheckCircle className="w-3 h-3 mr-1" /> : null}
                            {referral.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="rewards" className="space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle>Available Rewards</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50">
                      <div>
                        <h3 className="font-semibold">Commission Earnings</h3>
                        <p className="text-sm text-muted-foreground">Available to withdraw</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-crypto-cyan">$145.50</p>
                        <Button className="mt-2 bg-crypto-cyan hover:opacity-90">Withdraw</Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50">
                      <div>
                        <h3 className="font-semibold">Bonus Rewards</h3>
                        <p className="text-sm text-muted-foreground">Special milestone bonuses</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-crypto-orange">$50.00</p>
                        <Badge className="bg-crypto-orange/20 text-crypto-orange">
                          <Gift className="w-3 h-3 mr-1" />
                          Milestone
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="leaderboard" className="space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle>Top Referrers This Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { rank: 1, address: "0x1a2b3c4d5e6f...", referrals: 45, earnings: "$892.50" },
                      { rank: 2, address: "0x7g8h9i0j1k2l...", referrals: 38, earnings: "$756.00" },
                      { rank: 3, address: "0xm3n4o5p6q7r8...", referrals: 31, earnings: "$620.00" },
                      { rank: 4, address: "0x742d35cc6abf...", referrals: 12, earnings: "$145.50" },
                    ].map((leader) => (
                      <div
                        key={leader.rank}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                              leader.rank === 1
                                ? "bg-yellow-500/20 text-yellow-400"
                                : leader.rank === 2
                                ? "bg-gray-500/20 text-gray-400"
                                : leader.rank === 3
                                ? "bg-orange-500/20 text-orange-400"
                                : "bg-muted/20 text-muted-foreground"
                            }`}
                          >
                            {leader.rank}
                          </div>
                          <div>
                            <p className="font-mono text-sm">{leader.address}</p>
                            <p className="text-sm text-muted-foreground">{leader.referrals} referrals</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{leader.earnings}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px]">
        <div className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-md mx-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-primary/20 border border-primary/30">
              <Users className="w-12 h-12 text-primary" />
            </div>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Coming Soon
            </h1>
            <p className="text-xl text-foreground font-medium">
              Referral Program
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We're building a powerful referral system that rewards you for bringing new users to 
              Ajira Pay. Earn commissions, climb tiers, and unlock exclusive benefits.
            </p>
          </div>

          <div className="pt-4">
            <div className="flex justify-center space-x-2 mb-4">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-primary/60 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-primary/30 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
            </div>
            <p className="text-sm text-muted-foreground">
              Expected launch: Q3 2025
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}