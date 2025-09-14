import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Zap, 
  CheckCircle, 
  Coins, 
  FileText, 
  Clock,
  TrendingUp,
  Play,
  Pause,
  Info,
  Eye,
  EyeOff,
  ArrowRight
} from 'lucide-react';

// Type definitions to match the main component's data structures
interface Token {
  text: string;
  image: string;
  decimals: number;
  value: string;
  id: string;
}

interface Chain {
  id: number;
  name: string;
  logoUri?: string;
  isActive: boolean;
  alias?: string;
  coingeckoPlatformName?: string;
  blockExplorerUrl?: string;
}

interface StreamRates {
  perSecond: string;
  perHour: string;
  perDay: string;
}

interface DurationInfo {
  days: number;
  hours: number;
  minutes: number;
  totalMs: number;
}

interface EnhancedStreamPreviewProps {
  recipient: string;
  resolvedAddress?: string;
  amount: string;
  token?: Token;
  selectedChain?: Chain;
  startDate?: string;
  endDate?: string;
  description?: string;
  streamRates: StreamRates;
  isENSName?: boolean;
  ensResolvedAddress?: string;
  isTokenSelected: boolean;
  isValidAddress: boolean;
}

type HoveredSection = 'recipient' | 'amount' | 'chain' | 'rate' | 'timeline' | 'description' | null;

const formatTokenAmount = (amount: string, decimals: number = 18): string => {
  const num = parseFloat(amount);
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K';
  return num.toLocaleString();
};

const EnhancedStreamPreview: React.FC<EnhancedStreamPreviewProps> = ({ 
  recipient, 
  resolvedAddress, 
  amount, 
  token, 
  selectedChain, 
  startDate, 
  endDate, 
  description, 
  streamRates, 
  isENSName = false, 
  ensResolvedAddress,
  isTokenSelected,
  isValidAddress 
}) => {
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [hoveredSection, setHoveredSection] = useState<HoveredSection>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const durationInfo = useMemo((): DurationInfo | null => {
    if (!startDate || !endDate) return null;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffMs = end.getTime() - start.getTime();
    
    if (diffMs <= 0) return null;
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return { days, hours, minutes, totalMs: diffMs };
  }, [startDate, endDate]);

  const StreamingAnimation: React.FC = () => (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`w-1 h-1 rounded-full transition-all duration-300 ${
            isPlaying ? 'bg-crypto-cyan' : 'bg-muted-foreground'
          }`}
          style={{
            animation: isPlaying ? `flow 2s ease-in-out infinite` : 'none',
            animationDelay: `${i * 0.2}s`,
            opacity: isPlaying ? 1 : 0.3
          }}
        />
      ))}
      <style jsx>{`
        @keyframes flow {
          0%, 100% { 
            transform: scale(1);
            opacity: 0.4;
          }
          50% { 
            transform: scale(1.3);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );

  const handlePlayPause = (): void => {
    setIsPlaying(!isPlaying);
  };

  const handleToggleDetails = (): void => {
    setShowDetails(!showDetails);
  };

  const handleMouseEnter = (section: HoveredSection): void => {
    setHoveredSection(section);
  };

  const handleMouseLeave = (): void => {
    setHoveredSection(null);
  };

  const renderDurationBadges = (): React.ReactElement[] | React.ReactElement => {
    if (!durationInfo) {
      return (
        <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
          Duration not set
        </span>
      );
    }

    const parts: React.ReactElement[] = [];
    
    if (durationInfo.days > 0) {
      parts.push(
        <span key="days" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
          {durationInfo.days}d
        </span>
      );
    }
    
    if (durationInfo.hours > 0) {
      parts.push(
        <span key="hours" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
          {durationInfo.hours}h
        </span>
      );
    }
    
    if (durationInfo.minutes > 0) {
      parts.push(
        <span key="minutes" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
          {durationInfo.minutes}m
        </span>
      );
    }
    
    return parts.length > 0 ? parts : (
      <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
        &lt;1m
      </span>
    );
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: false 
    });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-transparent to-accent/[0.02] rounded-xl" />
      
      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
        backgroundSize: '20px 20px'
      }} />

      <div className="relative p-6 bg-card/60 backdrop-blur-sm rounded-xl border border-border/50 shadow-lg">
        {/* Header with Stream Status */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-lg border border-primary/20">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-lg text-foreground">Stream Preview</h4>
              <p className="text-sm text-muted-foreground">Review your stream configuration</p>
            </div>
          </div>
          
          {/* Enhanced controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePlayPause}
              className="p-2 bg-muted/20 hover:bg-muted/40 rounded-lg border border-border/30 transition-all duration-200 hover:shadow-md"
              type="button"
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            </button>
            
            <button
              onClick={handleToggleDetails}
              className="flex items-center gap-1 px-2 py-1 bg-primary/10 hover:bg-primary/15 text-primary rounded-lg border border-primary/20 transition-all duration-200 text-xs"
              type="button"
            >
              {showDetails ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span className="font-medium">{showDetails ? 'Less' : 'More'}</span>
            </button>
            
            {/* Stream Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-emerald-400">Ready</span>
            </div>
          </div>
        </div>

        {/* Main Stream Info Grid */}
        <div className="space-y-4 mb-6">
          
          {/* Recipient Section */}
          <div 
            className={`flex items-start justify-between p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
              hoveredSection === 'recipient' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
            }`}
            onMouseEnter={() => handleMouseEnter('recipient')}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Recipient</span>
                {(isValidAddress || (isENSName && ensResolvedAddress)) && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                )}
              </div>
              
              {isENSName && ensResolvedAddress ? (
                <div className="space-y-1">
                  <div className="font-semibold text-foreground">{recipient}</div>
                  <div className="text-sm font-mono text-muted-foreground">
                    {ensResolvedAddress.slice(0, 10)}...{ensResolvedAddress.slice(-8)}
                  </div>
                </div>
              ) : isValidAddress ? (
                <div className="font-mono text-foreground">
                  {recipient.slice(0, 10)}...{recipient.slice(-8)}
                </div>
              ) : (
                <span className="text-muted-foreground italic">Not set</span>
              )}
            </div>
            
            {showDetails && recipient && (
              <div className="text-xs text-emerald-400">
                <StreamingAnimation />
              </div>
            )}
          </div>

          {/* Token & Chain Info */}
          <div className="grid grid-cols-2 gap-4">
            {/* Token Amount */}
            <div 
              className={`p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
                hoveredSection === 'amount' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
              }`}
              onMouseEnter={() => handleMouseEnter('amount')}
              onMouseLeave={handleMouseLeave}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Total Amount</span>
              </div>
              
              <div className="flex items-center gap-3">
                {token?.image && (
                  <div className="relative flex-shrink-0">
                    <img 
                      src={token.image} 
                      alt={token.text}
                      className="w-8 h-8 rounded-full border border-border/50"
                    />
                    {selectedChain?.logoUri && (
                      <img 
                        src={selectedChain.logoUri} 
                        alt={selectedChain.name}
                        className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border border-background"
                      />
                    )}
                  </div>
                )}
                
                <div>
                  <div className="font-bold text-xl text-foreground">
                    {isTokenSelected && parseFloat(amount) > 0 ? (
                      formatTokenAmount(amount, token?.decimals)
                    ) : (
                      "0"
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">{token?.text || "Token"}</div>
                </div>
              </div>
              
              {showDetails && selectedChain && (
                <div className="mt-2 text-xs text-muted-foreground">
                  Network: {selectedChain.name}
                </div>
              )}
            </div>

            {/* Chain Info */}
            <div 
              className={`p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
                hoveredSection === 'chain' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
              }`}
              onMouseEnter={() => handleMouseEnter('chain')}
              onMouseLeave={handleMouseLeave}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Network</span>
              </div>
              
              <div className="flex items-center gap-3">
                {selectedChain?.logoUri && (
                  <img 
                    src={selectedChain.logoUri} 
                    alt={selectedChain.name}
                    className="w-8 h-8 rounded-full border border-border/50"
                  />
                )}
                <div>
                  <div className="font-semibold text-foreground">{selectedChain?.name || 'Not Selected'}</div>
                  <div className="text-sm text-muted-foreground">Mainnet</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stream Rate */}
          <div 
            className={`p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
              hoveredSection === 'rate' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
            }`}
            onMouseEnter={() => handleMouseEnter('rate')}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Streaming Rate</span>
              </div>
              
              {/* Flow indicator */}
              <StreamingAnimation />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-lg font-bold text-foreground">
                  {isTokenSelected ? streamRates.perSecond : "0"}
                </div>
                <div className="text-sm text-muted-foreground">{token?.text}/second</div>
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">
                  {isTokenSelected ? streamRates.perDay : "0"}
                </div>
                <div className="text-sm text-muted-foreground">{token?.text}/day</div>
              </div>
            </div>
            
            {showDetails && (
              <div className="mt-3 pt-3 border-t border-border/20">
                <div className="text-sm font-bold text-crypto-cyan">
                  {isTokenSelected ? streamRates.perHour : "0"} {token?.text}/hour
                </div>
              </div>
            )}
          </div>

          {/* Duration Timeline */}
          <div 
            className={`p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
              hoveredSection === 'timeline' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
            }`}
            onMouseEnter={() => handleMouseEnter('timeline')}
            onMouseLeave={handleMouseLeave}
          >
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Duration</span>
            </div>
            
            {/* Duration badges */}
            {durationInfo ? (
              <div className="flex items-center gap-2 mb-4">
                {renderDurationBadges()}
              </div>
            ) : (
              <div className="mb-4">
                <span className="text-sm text-muted-foreground italic">Duration will appear when dates are set</span>
              </div>
            )}
            
            {/* Timeline Visual */}
            <div className="space-y-3">
              {/* Enhanced progress bar */}
              <div className="relative h-1.5 bg-muted/50 rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-primary/50 to-primary rounded-full" />
                {showDetails && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                )}
              </div>
              
              {/* Date range */}
              <div className="flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-foreground">
                    {startDate ? formatDate(startDate) : "Start date"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {startDate ? formatTime(startDate) : "--:--"}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-medium text-foreground">
                    {endDate ? formatDate(endDate) : "End date"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {endDate ? formatTime(endDate) : "--:--"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description (if provided) */}
          {description && (
            <div 
              className={`p-4 bg-muted/30 rounded-lg border transition-all duration-300 hover:shadow-md ${
                hoveredSection === 'description' ? 'border-primary/30 bg-muted/40' : 'border-border/30'
              }`}
              onMouseEnter={() => handleMouseEnter('description')}
              onMouseLeave={handleMouseLeave}
            >
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Description</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed">{description}</p>
            </div>
          )}
        </div>

        {/* Footer Stats */}
        <div className="pt-4 border-t border-border/30">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Type</div>
              <div className="font-semibold text-sm text-foreground">Linear</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Status</div>
              <div className="font-semibold text-sm text-emerald-400">Ready</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Blockchain</div>
              <div className="font-semibold text-sm text-foreground">{selectedChain?.name || 'N/A'}</div>
            </div>
          </div>
        </div>

        {/* Call to action hint */}
        {showDetails && (
          <div className="mt-4 flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-lg border border-primary/20">
            <Info className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">
              Review configuration above, then proceed with approval and creation
            </span>
            <ArrowRight className="w-4 h-4 text-primary" />
          </div>
        )}

        <style jsx>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          .animate-shimmer {
            animation: shimmer 3s ease-in-out infinite;
          }
        `}</style>
      </div>
    </div>
  );
};

export default EnhancedStreamPreview;