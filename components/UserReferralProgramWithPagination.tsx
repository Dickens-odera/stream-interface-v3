"use client"; 

import { useState, useEffect } from "react";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  DollarSign, 
  Gift, 
  Share2, 
  Copy, 
  CheckCircle, 
  Trophy, 
  TrendingUp, 
  Star, 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useReferrals } from "@/hooks/useReferrals";
import type { 
  ReferralStats, 
  ReferralUser, 
  GeneratedReferralCode,
  TierType 
} from "@/types/referral";
import { ReferralShimmerLoader } from "@/components/ReferralShimmerLoader"

export default function UserReferralProgramWithPagination() {
  const { toast } = useToast();
  const { referralData, loading, generateReferralCode } = useReferrals();
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralLink, setReferralLink] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);

  // Referrals tab state
  const [referralSearchTerm, setReferralSearchTerm] = useState("");
  const [referralFilterStatus, setReferralFilterStatus] = useState("all");
  const [referralFilterTier, setReferralFilterTier] = useState("all");
  const [referralSortBy, setReferralSortBy] = useState("joinedAt");
  const [referralSortOrder, setReferralSortOrder] = useState<"asc" | "desc">("desc");
  const [referralCurrentPage, setReferralCurrentPage] = useState(1);

  // Leaderboard tab state
  const [leaderboardSearchTerm, setLeaderboardSearchTerm] = useState("");
  const [leaderboardFilterPeriod, setLeaderboardFilterPeriod] = useState("month");
  const [leaderboardSortBy, setLeaderboardSortBy] = useState("rank");
  const [leaderboardSortOrder, setLeaderboardSortOrder] = useState<"asc" | "desc">("asc");
  const [leaderboardCurrentPage, setLeaderboardCurrentPage] = useState(1);

  const itemsPerPage = 6;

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

  // Filter and sort referrals
  const filteredReferrals = referrals.filter(referral => {
    const matchesSearch = 
      referral.address.toLowerCase().includes(referralSearchTerm.toLowerCase()) ||
      referral.tier.toLowerCase().includes(referralSearchTerm.toLowerCase());
    
    const matchesStatus = referralFilterStatus === "all" || referral.status.toLowerCase() === referralFilterStatus.toLowerCase();
    const matchesTier = referralFilterTier === "all" || referral.tier.toLowerCase() === referralFilterTier.toLowerCase();
    
    return matchesSearch && matchesStatus && matchesTier;
  });

  const sortedReferrals = [...filteredReferrals].sort((a, b) => {
    let aValue: any = a[referralSortBy as keyof ReferralUser];
    let bValue: any = b[referralSortBy as keyof ReferralUser];
    
    if (referralSortBy === "commission" || referralSortBy === "totalStreamed") {
      aValue = parseFloat(aValue.toString().replace(/[$,]/g, ""));
      bValue = parseFloat(bValue.toString().replace(/[$,]/g, ""));
    }
    
    if (referralSortBy === "joinedAt") {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }
    
    if (referralSortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Paginate referrals
  const referralTotalPages = Math.ceil(sortedReferrals.length / itemsPerPage);
  const referralStartIndex = (referralCurrentPage - 1) * itemsPerPage;
  const paginatedReferrals = sortedReferrals.slice(referralStartIndex, referralStartIndex + itemsPerPage);

  // Filter and sort leaderboard
  const filteredLeaderboard = leaderboard.filter(leader => {
    const address = leader.displayAddress || leader.address || '';
    return address.toLowerCase().includes(leaderboardSearchTerm.toLowerCase());
  });

  const sortedLeaderboard = [...filteredLeaderboard].sort((a, b) => {
    let aValue: any = a[leaderboardSortBy as keyof typeof a];
    let bValue: any = b[leaderboardSortBy as keyof typeof b];
    
    if (leaderboardSortBy === "monthlyEarnings" || leaderboardSortBy === "totalEarnings") {
      aValue = parseFloat(aValue?.toString().replace(/[$,]/g, "") || "0");
      bValue = parseFloat(bValue?.toString().replace(/[$,]/g, "") || "0");
    }
    
    if (leaderboardSortBy === "monthlyReferrals" || leaderboardSortBy === "totalReferrals") {
      aValue = parseInt(aValue?.toString() || "0");
      bValue = parseInt(bValue?.toString() || "0");
    }
    
    if (leaderboardSortOrder === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Paginate leaderboard
  const leaderboardTotalPages = Math.ceil(sortedLeaderboard.length / itemsPerPage);
  const leaderboardStartIndex = (leaderboardCurrentPage - 1) * itemsPerPage;
  const paginatedLeaderboard = sortedLeaderboard.slice(leaderboardStartIndex, leaderboardStartIndex + itemsPerPage);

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

  const clearReferralFilters = () => {
    setReferralSearchTerm("");
    setReferralFilterStatus("all");
    setReferralFilterTier("all");
    setReferralCurrentPage(1);
  };

  const clearLeaderboardFilters = () => {
    setLeaderboardSearchTerm("");
    setLeaderboardFilterPeriod("month");
    setLeaderboardCurrentPage(1);
  };

  // Pagination component
  const Pagination = ({ 
    currentPage, 
    totalPages, 
    onPageChange 
  }: { 
    currentPage: number; 
    totalPages: number; 
    onPageChange: (page: number) => void; 
  }) => {
    if (totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-center gap-2 mt-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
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
              onClick={() => onPageChange(page)}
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
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="bg-muted/20 border-border/50"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  if (loading && !isInitialized) {
    return <ReferralShimmerLoader />;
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
          {/* Search and Filter Controls for Referrals */}
          <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="lg:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by address, tier..."
                  value={referralSearchTerm}
                  onChange={(e) => setReferralSearchTerm(e.target.value)}
                  className="pl-10 bg-muted/20 border-border/50"
                />
              </div>

              {/* Status Filter */}
              <Select value={referralFilterStatus} onValueChange={setReferralFilterStatus}>
                <SelectTrigger className="bg-muted/20 border-border/50">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>

              {/* Tier Filter */}
              <Select value={referralFilterTier} onValueChange={setReferralFilterTier}>
                <SelectTrigger className="bg-muted/20 border-border/50">
                  <SelectValue placeholder="Filter by tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="bronze">Bronze</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort */}
              <div className="flex gap-2">
                <Select value={referralSortBy} onValueChange={setReferralSortBy}>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="joinedAt">Join Date</SelectItem>
                    <SelectItem value="commission">Commission</SelectItem>
                    <SelectItem value="totalStreamed">Total Streamed</SelectItem>
                    <SelectItem value="tier">Tier</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setReferralSortOrder(referralSortOrder === "asc" ? "desc" : "asc")}
                  className="bg-muted/20 border-border/50"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Results Info */}
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {referralStartIndex + 1}-{Math.min(referralStartIndex + itemsPerPage, sortedReferrals.length)} of {sortedReferrals.length} referrals
              </span>
              {(referralSearchTerm || referralFilterStatus !== "all" || referralFilterTier !== "all") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearReferralFilters}
                  className="text-crypto-cyan hover:text-crypto-cyan/80"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Referrals List */}
          <div className="space-y-4">
            {paginatedReferrals.length === 0 ? (
              <Card className="bg-gradient-cosmic border-border/50">
                <CardContent className="p-8 text-center">
                  {referralSearchTerm || referralFilterStatus !== "all" || referralFilterTier !== "all" ? (
                    <>
                      <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No referrals found</h3>
                      <p className="text-muted-foreground">
                        Try adjusting your filters or search terms
                      </p>
                    </>
                  ) : (
                    <>
                      <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No referrals yet</h3>
                      <p className="text-muted-foreground">
                        Start sharing your referral link to earn commissions!
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            ) : (
              paginatedReferrals.map((referral: ReferralUser) => (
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

          {/* Referrals Pagination */}
          <Pagination 
            currentPage={referralCurrentPage}
            totalPages={referralTotalPages}
            onPageChange={setReferralCurrentPage}
          />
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
          {/* Search and Filter Controls for Leaderboard */}
          <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search */}
              <div className="lg:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by address..."
                  value={leaderboardSearchTerm}
                  onChange={(e) => setLeaderboardSearchTerm(e.target.value)}
                  className="pl-10 bg-muted/20 border-border/50"
                />
              </div>

              {/* Period Filter */}
              <Select value={leaderboardFilterPeriod} onValueChange={setLeaderboardFilterPeriod}>
                <SelectTrigger className="bg-muted/20 border-border/50">
                  <SelectValue placeholder="Filter by period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort */}
              <div className="flex gap-2">
                <Select value={leaderboardSortBy} onValueChange={setLeaderboardSortBy}>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rank">Rank</SelectItem>
                    <SelectItem value="monthlyEarnings">Monthly Earnings</SelectItem>
                    <SelectItem value="totalEarnings">Total Earnings</SelectItem>
                    <SelectItem value="monthlyReferrals">Monthly Referrals</SelectItem>
                    <SelectItem value="totalReferrals">Total Referrals</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setLeaderboardSortOrder(leaderboardSortOrder === "asc" ? "desc" : "asc")}
                  className="bg-muted/20 border-border/50"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Results Info */}
            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                Showing {leaderboardStartIndex + 1}-{Math.min(leaderboardStartIndex + itemsPerPage, sortedLeaderboard.length)} of {sortedLeaderboard.length} users
              </span>
              {(leaderboardSearchTerm || leaderboardFilterPeriod !== "month") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearLeaderboardFilters}
                  className="text-crypto-cyan hover:text-crypto-cyan/80"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          <Card className="bg-gradient-cosmic border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Top Referrers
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
              ) : paginatedLeaderboard.length === 0 ? (
                <div className="text-center py-8">
                  {leaderboardSearchTerm ? (
                    <>
                      <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No users found</h3>
                      <p className="text-muted-foreground">
                        Try adjusting your search terms or filters.
                      </p>
                    </>
                  ) : (
                    <>
                      <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No data available</h3>
                      <p className="text-muted-foreground">
                        Leaderboard will appear once users start referring others.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {paginatedLeaderboard.map((leader, index) => {
                    const actualRank = leaderboardStartIndex + index + 1;
                    return (
                      <div
                        key={leader.id || index}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                              actualRank === 1
                                ? "bg-yellow-500/20 text-yellow-400"
                                : actualRank === 2
                                ? "bg-gray-500/20 text-gray-400"
                                : actualRank === 3
                                ? "bg-orange-500/20 text-orange-400"
                                : "bg-muted/20 text-muted-foreground"
                            }`}
                          >
                            {actualRank}
                          </div>
                          <div>
                            <p className="font-mono text-sm">
                              {leader.displayAddress || leader.address || `User ${actualRank}`}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{leader.monthlyReferrals || leader.totalReferrals || 0} referrals</span>
                              <span>{leaderboardFilterPeriod === "month" ? "this month" : "total"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">
                            ${leader.monthlyEarnings || leader.totalEarnings || '0.00'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {leaderboardFilterPeriod === "month" ? "This month" : "All time"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Leaderboard Pagination */}
              <Pagination 
                currentPage={leaderboardCurrentPage}
                totalPages={leaderboardTotalPages}
                onPageChange={setLeaderboardCurrentPage}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}