'use client'

import { 
  ArrowDownToLine, 
  ArrowUpFromLine, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  ArrowUpToLine,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

const StreamCardShimmer = () => (
  <Card className="bg-gradient-cosmic border-border/50 animate-pulse">
    <CardContent className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-muted/40 rounded-full animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-5 bg-muted/40 rounded w-16 animate-pulse"></div>
            <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-muted/40 rounded-full animate-pulse"></div>
          <div className="h-4 bg-muted/40 rounded w-12 animate-pulse"></div>
        </div>
      </div>

      {/* Amount and Progress */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-6 bg-muted/40 rounded w-32 animate-pulse"></div>
          <div className="h-5 bg-muted/40 rounded w-16 animate-pulse"></div>
        </div>
        
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full bg-muted/20 rounded-full h-2">
            <div className="bg-muted/40 h-2 rounded-full w-1/3 animate-pulse"></div>
          </div>
          <div className="flex justify-between text-xs">
            <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
            <div className="h-3 bg-muted/40 rounded w-20 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Stream Details */}
      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/30">
        <div className="space-y-1">
          <div className="h-3 bg-muted/40 rounded w-12 animate-pulse"></div>
          <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
        </div>
        <div className="space-y-1">
          <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
          <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
        </div>
      </div>

      {/* Participants */}
      <div className="flex justify-between text-xs pt-2">
        <div className="space-y-1">
          <div className="h-3 bg-muted/40 rounded w-8 animate-pulse"></div>
          <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
        </div>
        <div className="space-y-1">
          <div className="h-3 bg-muted/40 rounded w-12 animate-pulse"></div>
          <div className="h-3 bg-muted/40 rounded w-16 animate-pulse"></div>
        </div>
      </div>

      {/* Action Button */}
      <Button 
        className="w-full bg-muted/20 border-border/50 opacity-50 cursor-not-allowed animate-pulse"
        disabled
      >
        <div className="w-16 h-4 bg-muted/40 rounded"></div>
      </Button>
    </CardContent>
  </Card>
);

const StreamListShimmer = () => (
  <div className="space-y-6">
    {/* Search and Filter Controls */}
    <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Search */}
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
          <Input
            placeholder="Search by token, address..."
            className="pl-10 bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
            disabled
          />
        </div>

        {/* Filters */}
        {[1, 2, 3, 4].map((index) => (
          <Select key={index} disabled>
            <SelectTrigger className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed">
              <div className="h-4 bg-muted/40 rounded w-20 animate-pulse"></div>
            </SelectTrigger>
          </Select>
        ))}

        {/* Sort */}
        <div className="flex gap-2">
          <Select disabled>
            <SelectTrigger className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed">
              <div className="h-4 bg-muted/40 rounded w-16 animate-pulse"></div>
            </SelectTrigger>
          </Select>
          <Button
            variant="outline"
            size="icon"
            className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
            disabled
          >
            <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* Results Info */}
      <div className="mt-4 flex items-center justify-between">
        <div className="h-4 bg-muted/40 rounded w-48 animate-pulse"></div>
        <div className="h-4 bg-muted/40 rounded w-24 animate-pulse"></div>
      </div>
    </div>

    {/* Streams Grid */}
    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((index) => (
        <StreamCardShimmer key={index} />
      ))}
    </div>

    {/* Pagination Shimmer */}
    <div className="flex items-center justify-center gap-2">
      <Button
        variant="outline"
        size="icon"
        className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
        disabled
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      <div className="flex items-center gap-1">
        {[1, 2, 3].map(page => (
          <Button
            key={page}
            variant="outline"
            size="icon"
            className="w-10 h-10 bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
            disabled
          >
            <div className="w-2 h-4 bg-muted/40 rounded animate-pulse"></div>
          </Button>
        ))}
      </div>

      <Button
        variant="outline"
        size="icon"
        className="bg-muted/20 border-border/50 opacity-50 cursor-not-allowed"
        disabled
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  </div>
);

interface DashboardShimmerLoaderProps {
  title?: string;
  description?: string;
  isDashboardShimmer?: boolean;
  loadingText?: string;
}

const DashboardShimmerLoader = ({ 
  title = "Welcome to Your Dashboard",
  description = "Monitor your token streams, portfolio, and create new streams across multiple chains.",
  isDashboardShimmer = true,
  loadingText
}: DashboardShimmerLoaderProps) => {
  return (
    <div className="space-y-8">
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCardShimmer icon={DollarSign} gradient="primary" />
        <StatsCardShimmer icon={Activity} gradient="cyan" />
        <StatsCardShimmer icon={ArrowDownToLine} gradient="orange" />
        <StatsCardShimmer icon={ArrowUpToLine} gradient="secondary" />
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50 animate-pulse">
        <div className="h-6 bg-muted/40 rounded w-32 mb-4 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-muted/20 h-12 rounded-lg animate-pulse"></div>
          <div className="bg-muted/20 h-12 rounded-lg animate-pulse"></div>
          <div className="bg-muted/20 h-12 rounded-lg animate-pulse"></div>
        </div>
      </div>

      {/* Recent Streams Section */}
      <div className="bg-gradient-cosmic rounded-xl p-6 border border-border/50">
        <div className="space-y-6">
          {/* Section Header */}
          <div className="flex items-center justify-between">
            <div className="h-8 bg-muted/40 rounded w-40 animate-pulse"></div>
            <div className="h-4 bg-muted/40 rounded w-32 animate-pulse"></div>
          </div>
          
          {/* StreamList Shimmer */}
          <StreamListShimmer />
        </div>
      </div>
    </div>
  );
};

export { DashboardShimmerLoader } ;