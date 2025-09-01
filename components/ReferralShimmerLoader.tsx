'use client'

import { 
  Users,
  DollarSign, 
  TrendingUp,
  Trophy,
  Share2,
  Gift,
  Copy,
  Star
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const StatsCardShimmer = ({ icon: Icon, gradient }: { icon: any; gradient: string }) => (
  <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
          <div className="h-8 bg-muted/40 rounded w-20 animate-pulse"></div>
          <div className="h-3 bg-muted/40 rounded w-32 animate-pulse"></div>
        </div>
        <Icon className="w-8 h-8 text-muted/40" />
      </div>
    </CardContent>
  </Card>
);

const ReferralCardShimmer = () => (
  <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-muted/40 rounded-full animate-pulse"></div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
              <div className="h-5 bg-muted/40 rounded w-16 animate-pulse"></div>
            </div>
            <div className="h-3 bg-muted/40 rounded w-28 animate-pulse"></div>
          </div>
        </div>
        <div className="text-right space-y-2">
          <div className="h-6 bg-muted/40 rounded w-16 animate-pulse"></div>
          <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
          <div className="h-5 bg-muted/40 rounded w-12 animate-pulse"></div>
        </div>
      </div>
    </CardContent>
  </Card>
);

const LeaderboardItemShimmer = () => (
  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50 animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-8 h-8 bg-muted/40 rounded-full animate-pulse"></div>
      <div className="space-y-2">
        <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
        <div className="h-3 bg-muted/40 rounded w-32 animate-pulse"></div>
      </div>
    </div>
    <div className="text-right space-y-2">
      <div className="h-5 bg-muted/40 rounded w-16 animate-pulse"></div>
      <div className="h-3 bg-muted/40 rounded w-20 animate-pulse"></div>
    </div>
  </div>
);

const TierCardShimmer = () => (
  <div className="text-center p-4 rounded-lg bg-muted/10 border border-border/50 animate-pulse">
    <div className="w-8 h-8 bg-muted/40 rounded mx-auto mb-2 animate-pulse"></div>
    <div className="h-5 bg-muted/40 rounded w-16 mx-auto mb-2 animate-pulse"></div>
    <div className="h-4 bg-muted/40 rounded w-20 mx-auto mb-2 animate-pulse"></div>
    <div className="h-6 bg-muted/40 rounded w-12 mx-auto animate-pulse"></div>
  </div>
);

interface ReferralShimmerLoaderProps {
  title?: string;
  description?: string;
  loadingText?: string;
}

const ReferralShimmerLoader = ({ 
  title = "Referral Hub",
  description = "Multiply your earnings: Refer friends, earn commissions, and unlock higher reward tiers.",
  loadingText = "Loading referral data..."
}: ReferralShimmerLoaderProps) => {
  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          {title}
        </h1>
        <p className="text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Loading Notification */}
      <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg animate-pulse">
        <div className="flex items-center gap-2">
          <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-sm text-blue-400">
            {loadingText}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCardShimmer icon={Users} gradient="primary" />
        <StatsCardShimmer icon={DollarSign} gradient="cyan" />
        <StatsCardShimmer icon={TrendingUp} gradient="orange" />
        <StatsCardShimmer icon={Trophy} gradient="secondary" />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20 animate-pulse">
          <TabsTrigger value="overview" className="opacity-50 cursor-not-allowed">Overview</TabsTrigger>
          <TabsTrigger value="referrals" className="opacity-50 cursor-not-allowed">My Referrals</TabsTrigger>
          <TabsTrigger value="rewards" className="opacity-50 cursor-not-allowed">Rewards</TabsTrigger>
          <TabsTrigger value="leaderboard" className="opacity-50 cursor-not-allowed">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Referral Link and Code Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Referral Link Card */}
            <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-muted/40" />
                  <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input 
                    className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed" 
                    disabled
                  />
                  <Button
                    className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1 bg-muted/20 opacity-50 cursor-not-allowed" disabled>
                    <Share2 className="w-4 h-4 mr-2" />
                    <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
                  </Button>
                  <Button variant="outline" className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed" disabled>
                    <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Referral Code Card */}
            <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-muted/40" />
                  <div className="h-5 bg-muted/40 rounded w-36 animate-pulse"></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    className="bg-muted/20 border-border/50 font-mono text-lg opacity-50 cursor-not-allowed"
                    disabled
                  />
                  <Button
                    className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <div className="h-4 bg-muted/40 rounded w-64 animate-pulse"></div>
              </CardContent>
            </Card>
          </div>

          {/* Commission Tiers */}
          <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted/40 rounded w-40 animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <TierCardShimmer />
                <TierCardShimmer />
                <TierCardShimmer />
                <TierCardShimmer />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-6">
          <div className="space-y-4">
            {/* Empty State Shimmer */}
            <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-muted/40 mx-auto mb-4" />
                <div className="h-6 bg-muted/40 rounded w-32 mx-auto mb-2 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-64 mx-auto animate-pulse"></div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted/40 rounded w-36 animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Available Rewards */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50 animate-pulse">
                  <div className="space-y-2">
                    <div className="h-5 bg-muted/40 rounded w-36 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-28 animate-pulse"></div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="h-8 bg-muted/40 rounded w-20 animate-pulse"></div>
                    <Button 
                      className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
                      disabled
                    >
                      <div className="w-16 h-4 bg-muted/40 rounded"></div>
                    </Button>
                  </div>
                </div>

                {/* Pending Rewards */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/10 border border-border/50 animate-pulse">
                  <div className="space-y-2">
                    <div className="h-5 bg-muted/40 rounded w-32 animate-pulse"></div>
                    <div className="h-4 bg-muted/40 rounded w-28 animate-pulse"></div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="h-8 bg-muted/40 rounded w-20 animate-pulse"></div>
                    <div className="h-5 bg-muted/40 rounded w-16 animate-pulse"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="h-6 bg-muted/40 rounded w-48 animate-pulse"></div>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
                  disabled
                >
                  <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Trophy className="w-12 h-12 text-muted/40 mx-auto mb-4" />
                <div className="h-6 bg-muted/40 rounded w-32 mx-auto mb-2 animate-pulse"></div>
                <div className="h-4 bg-muted/40 rounded w-64 mx-auto animate-pulse"></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export { ReferralShimmerLoader };