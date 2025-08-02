import React from 'react';

interface ShimmerHeaderProps{
  title: string;
  description: string;
  isDashboardShimmer?: boolean;
}

const StreamsShimmerLoader = ({title, description, isDashboardShimmer}: ShimmerHeaderProps) => {
  return (
    <div className="space-y-8">
      {/* Header Section - Static (no shimmer needed) */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          {title}
        </h1>
        <p className="text-muted-foreground">
          {description}
        </p>
      </div>

      {/* Stats Cards Shimmer */}
      <div className={`grid grid-cols-1 ${isDashboardShimmer ? "md:grid-cols-4": "md:grid-cols-3"}  gap-6`}>
        {/* Total Incoming Value Card */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-6 hover:border-primary/30 transition-all duration-300 group">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="p-2 rounded-lg bg-crypto-cyan/20">
              <div className="h-4 w-4 bg-gradient-to-r from-cyan-500/60 via-cyan-400/80 to-cyan-500/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-8 bg-gradient-to-r from-purple-600/60 via-purple-400/80 to-orange-500/60 rounded w-20 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="h-3 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-28 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          </div>
        </div>

        {/* Active Incoming Card */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-6 hover:border-primary/30 transition-all duration-300 group">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-24 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="p-2 rounded-lg bg-gradient-primary/20">
              <div className="h-4 w-4 bg-gradient-to-r from-purple-500/60 via-purple-400/80 to-purple-500/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-8 bg-gradient-to-r from-purple-600/60 via-purple-400/80 to-orange-500/60 rounded w-8 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="h-3 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          </div>
        </div>

        {/* Avg Stream Duration Card */}
        <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-6 hover:border-primary/30 transition-all duration-300 group">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-36 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="p-2 rounded-lg bg-gradient-secondary/20">
              <div className="h-4 w-4 bg-gradient-to-r from-orange-500/60 via-orange-400/80 to-orange-500/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-8 bg-gradient-to-r from-purple-600/60 via-purple-400/80 to-orange-500/60 rounded w-12 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            <div className="h-3 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          </div>
        </div>
        {
          isDashboardShimmer && (
          <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-lg p-6 hover:border-primary/30 transition-all duration-300 group">
              <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-36 animate-pulse bg-[length:200%_100%] animate-shimmer" />
                <div className="p-2 rounded-lg bg-gradient-secondary/20">
                  <div className="h-4 w-4 bg-gradient-to-r from-orange-500/60 via-orange-400/80 to-orange-500/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-8 bg-gradient-to-r from-purple-600/60 via-purple-400/80 to-orange-500/60 rounded w-12 animate-pulse bg-[length:200%_100%] animate-shimmer" />
                <div className="h-3 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
            </div>
          )
        }
      </div>

      {/* Stream List Title */}
      <div className="h-6 bg-gradient-to-r from-purple-700/50 via-purple-500/70 to-orange-600/50 rounded w-48 animate-pulse bg-[length:200%_100%] animate-shimmer" />

      {/* Search and Filters Section */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <div className="h-10 bg-gradient-to-r from-gray-800/60 via-gray-700/80 to-gray-800/60 rounded-lg animate-pulse bg-[length:200%_100%] animate-shimmer" />
        </div>
        
        {/* Filters */}
        <div className="flex gap-4 items-center">
          {/* All Status Dropdown */}
          <div className="h-10 bg-gradient-to-r from-gray-800/60 via-gray-700/80 to-gray-800/60 rounded-lg w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          
          {/* All Chains Dropdown */}
          <div className="h-10 bg-gradient-to-r from-gray-800/60 via-gray-700/80 to-gray-800/60 rounded-lg w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          
          {/* Date Dropdown */}
          <div className="h-10 bg-gradient-to-r from-gray-800/60 via-gray-700/80 to-gray-800/60 rounded-lg w-24 animate-pulse bg-[length:200%_100%] animate-shimmer" />
          
          {/* Sort Button */}
          <div className="h-10 w-10 bg-gradient-to-r from-gray-800/60 via-gray-700/80 to-gray-800/60 rounded-lg animate-pulse bg-[length:200%_100%] animate-shimmer" />
        </div>
      </div>

      {/* Results Count */}
      <div className="h-4 bg-gradient-to-r from-gray-700/60 via-gray-600/80 to-gray-700/60 rounded w-40 animate-pulse bg-[length:200%_100%] animate-shimmer" />

      {/* Stream Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="bg-gray-900/80 backdrop-blur-sm border border-gray-800/60 rounded-xl p-6 space-y-4 hover:border-purple-500/30 transition-all duration-300"
          >
            {/* Token Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                {/* Token Symbol */}
                <div className="h-6 bg-gradient-to-r from-purple-700/50 via-purple-500/70 to-orange-600/50 rounded w-12 animate-pulse bg-[length:200%_100%] animate-shimmer" />
                {/* From Address */}
                <div className="h-4 bg-gradient-to-r from-gray-700/60 via-gray-600/80 to-gray-700/60 rounded w-32 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
              
              {/* Status Badge */}
              <div className="h-6 bg-gradient-to-r from-orange-600/70 via-orange-500/90 to-orange-600/70 rounded-full w-16 animate-pulse bg-[length:200%_100%] animate-shimmer" />
            </div>

            {/* Amount and Rate */}
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                {/* Amount */}
                <div className="h-8 bg-gradient-to-r from-purple-600/60 via-purple-400/80 to-orange-500/60 rounded w-16 animate-pulse bg-[length:200%_100%] animate-shimmer" />
                {/* Rate per second */}
                <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-28 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
              
              {/* Direction Icon */}
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-600/60 to-cyan-500/80 rounded-lg animate-pulse flex items-center justify-center">
                <div className="w-4 h-4 bg-gradient-to-r from-cyan-400/60 via-cyan-300/80 to-cyan-400/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
            </div>

            {/* Progress Section */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-16 animate-pulse bg-[length:200%_100%] animate-shimmer" />
                <div className="h-4 bg-gradient-to-r from-purple-500/60 via-orange-500/80 to-purple-500/60 rounded w-10 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-800/60 rounded-full h-2">
                <div 
                  className="h-2 bg-gradient-to-r from-purple-500/80 via-purple-400/100 to-purple-500/80 rounded-full animate-pulse bg-[length:200%_100%] animate-shimmer" 
                  style={{ width: '100%' }} 
                />
              </div>
            </div>

            {/* Bottom Info */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {/* Clock Icon */}
                <div className="w-4 h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
                {/* Time Text */}
                <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-24 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
              
              <div className="flex items-center gap-2">
                {/* Network Icon */}
                <div className="w-4 h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded animate-pulse bg-[length:200%_100%] animate-shimmer" />
                {/* Chain Name */}
                <div className="h-4 bg-gradient-to-r from-gray-600/60 via-gray-500/80 to-gray-600/60 rounded w-12 animate-pulse bg-[length:200%_100%] animate-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StreamsShimmerLoader;