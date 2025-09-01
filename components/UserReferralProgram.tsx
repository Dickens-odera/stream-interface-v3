"use client"; 

import { useState, useEffect } from "react";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, DollarSign, Gift, Share2, Copy, CheckCircle, Trophy, TrendingUp, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useReferrals } from "@/hooks/useReferrals";
import type { 
  ReferralStats, 
  ReferralUser, 
  GeneratedReferralCode,
  TierType 
} from "@/types/referral";
import { ReferralShimmerLoader } from "@/components/ReferralShimmerLoader"

export default function UserReferralProgram() {
  const { toast } = useToast();
  const { referralData, loading, generateReferralCode } = useReferrals();
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralLink, setReferralLink] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const locallyGenerateReferralCode = (): string => {
    const characters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
    let result = 'user_';
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  };

  const getReferralCode = (): string => {
    if (typeof window === 'undefined') return '';
    
    const existingCode = localStorage.getItem('referralCode');
    
    if (existingCode) {
      return existingCode;
    }
    
    const newCode = locallyGenerateReferralCode();
    localStorage.setItem('referralCode', newCode);
    return newCode;
  };

  const copyToClipboard = (text: string, label: string): void => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  const fetchLeaderboard = async (): Promise<void> => {
    setLeaderboardLoading(true);
    try {
      const response = await fetch('/api/referrals/leaderboard');
      const data = await response.json();
      
      if (response.ok && data.success) {
        setLeaderboard(data.leaderboard || []);
      } else {
        console.error('Failed to fetch leaderboard:', data.error);
        setLeaderboard([]);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setLeaderboard([]);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  // Initialize referral code only once
  useEffect(() => {
    if (!isInitialized) {
      const initializeReferral = async () => {
        try {
          const result: GeneratedReferralCode | null = await generateReferralCode();
          if (result) {
            setReferralCode(result.code);
            setReferralLink(result.link);
          } else {
            // Fallback to local generation if API fails
            const localCode = getReferralCode();
            const localLink = `${APP_URL}/dashboard?ref=${localCode}`;
            setReferralCode(localCode);
            setReferralLink(localLink);
          }
        } catch (error) {
          console.error('Failed to generate referral code:', error);
          // Fallback to local generation
          const localCode = getReferralCode();
          const localLink = `${APP_URL}/dashboard?ref=${localCode}`;
          setReferralCode(localCode);
          setReferralLink(localLink);
        } finally {
          setIsInitialized(true);
        }
      };
      
      initializeReferral();
    }
  }, [generateReferralCode, isInitialized, APP_URL]);

  // Fetch leaderboard data on component mount
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Provide default values with proper typing
  const defaultStats: ReferralStats = {
    totalReferrals: '0',
    totalEarned: '$0.00',
    thisMonth: '$0.00',
    conversionRate: '0%',
    tier: 'bronze'
  };

  const stats: ReferralStats = referralData?.stats || defaultStats;
  const referrals: ReferralUser[] = referralData?.referrals || [];

  const getTierIcon = (tier: TierType) => {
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

  const getTierColor = (tier: TierType): string => {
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

  if (loading && !isInitialized) {
    return (
      // <div className="flex items-center justify-center min-h-[400px]">
      //   <div className="text-center">
      //     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
      //     <p className="text-muted-foreground">Loading referral data...</p>
      //   </div>
      // </div>
      <ReferralShimmerLoader />
    );
  }

  return (
    <div className="space-y-8 p-6">
      
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Referral Hub
        </h1>
        <p className="text-muted-foreground">
          Multiply your earnings: Refer friends, earn commissions, and unlock higher reward tiers.
        </p>
      </div>
            
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Referrals"
          value={stats.totalReferrals}
          subtitle="Active users"
          icon={Users}
          gradient="primary"
        />
        <StatsCard
          title="Total Earned"
          value={stats.totalEarned}
          subtitle="Commission earned"
          icon={DollarSign}
          gradient="cyan"
        />
        <StatsCard
          title="This Month"
          value={stats.thisMonth}
          subtitle="Recent earnings"
          icon={TrendingUp}
          gradient="orange"
        />
        <StatsCard
          title="Conversion Rate"
          value={stats.conversionRate}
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
            {referrals.length === 0 ? (
              <Card className="bg-gradient-cosmic border-border/50">
                <CardContent className="p-8 text-center">
                  <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No referrals yet</h3>
                  <p className="text-muted-foreground">
                    Start sharing your referral link to earn commissions!
                  </p>
                </CardContent>
              </Card>
            ) : (
              referrals.map((referral: ReferralUser) => (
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
              ))
            )}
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
                    <p className="text-2xl font-bold text-crypto-cyan">
                      {referralData?.earnings?.available || '$0.00'}
                    </p>
                    <Button className="mt-2 bg-crypto-cyan hover:opacity-90">Withdraw</Button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50">
                  <div>
                    <h3 className="font-semibold">Pending Rewards</h3>
                    <p className="text-sm text-muted-foreground">Processing earnings</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-crypto-orange">
                      {referralData?.earnings?.pending || '$0.00'}
                    </p>
                    <Badge className="bg-crypto-orange/20 text-crypto-orange">
                      <Gift className="w-3 h-3 mr-1" />
                      Pending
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
              <CardTitle className="flex items-center justify-between">
                Top Referrers This Month
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchLeaderboard}
                  disabled={leaderboardLoading}
                  className="bg-muted/20 border-border/50"
                >
                  {leaderboardLoading ? 'Loading...' : 'Refresh'}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboardLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                  <span className="text-muted-foreground">Loading leaderboard...</span>
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No data available</h3>
                  <p className="text-muted-foreground">
                    Leaderboard will appear once users start referring others.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leaderboard.map((leader, index) => (
                    <div
                      key={leader.id || index}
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
                          {leader.rank || index + 1}
                        </div>
                        <div>
                          <p className="font-mono text-sm">
                            {leader.displayAddress || leader.address || `User ${index + 1}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {leader.monthlyReferrals || leader.totalReferrals || 0} referrals this month
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">
                          ${leader.monthlyEarnings || leader.totalEarnings || '0.00'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Total: ${leader.totalEarnings || '0.00'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}