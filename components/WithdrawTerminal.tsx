"use client"

import { useState, ChangeEventHandler, HTMLProps, useCallback, useMemo, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Zap, 
  Clock,
  ArrowDownToLine,
  Percent,
  Calculator,
  CheckCircle,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Shield,
  Coins,
  X,
  AlertCircle,
  Copy,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  formatTokenAmount,
  formatStreamRate,
  formatDateTime,
  formatDuration,
  formatTimeRemaining,
  formatPercentage,
  formatAddress,
  formatStreamStatus,
  formatGas
} from "@/utils/formatters";
import { ChainProps } from "@/lib/constants/chains";
import { useGetStreamChain } from "@/hooks/useGetStreamChain";
import Image from "next/image"
import { Zero, MaxUint256 } from "@ethersproject/constants";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import erc20ABI from "@/lib/constants/abis/erc20";
import { bigNumberToHumanFormat, bigNumberToRoundedHumanFormat } from "@/lib/utils";
import { BigNumberInput } from 'big-number-input';
import { format } from "date-fns";
import { 
  useChainId, 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useAccount,
  useEnsAddress,
  useEnsName,
  type BaseError
} from "wagmi";
import {BaseError as WagmiError} from "wagmi";
import { isAddress, parseUnits } from "ethers";
import { BigNumber } from "@ethersproject/bignumber";
import { getTokens, TokenItem } from "@/helpers/tokens";
import { useChainModal } from "@rainbow-me/rainbowkit";
import { StreamStatus } from "@/helpers/stream";
import Link from "next/link"

interface WithdrawTerminalProps {
  tokenSymbol: string;
  availableAmount: string;
  streamRate: string;
  totalAmount: string;
  tokenDecimals?: number
  chainId?: number;
  streamContractAddress?: string;
  streamContractAbi?: any;
  streamId?: number;
  sender?: string;
  recipient?: string;
  streamStatus: StreamStatus,
  chain?: ChainProps
}

type OverlayType = 'withdraw-pending' | 'withdraw-success' | 'withdraw-error' | null;

// Helper function to safely format numbers with proper precision
const safeFormatNumber = (value: number, decimals: number = 6): string => {
  if (!isFinite(value) || isNaN(value)) return "0";
  
  // Round to avoid floating point precision issues
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  
  return rounded.toFixed(decimals);
};

// Helper function to safely parse float values
const safeParseFloat = (value: string): number => {
  const parsed = parseFloat(value);
  return isFinite(parsed) && !isNaN(parsed) ? parsed : 0;
};

// Helper function to extract human-readable error messages
const parseWagmiError = (error: any): string => {
  if (!error) return 'An unexpected error occurred';

  let message = '';
  
  // Handle different error types
  if (typeof error === 'string') {
    message = error;
  } else if (error?.shortMessage) {
    message = error.shortMessage;
  } else if (error?.message) {
    message = error.message;
  } else if (error?.reason) {
    message = error.reason;
  } else {
    message = 'Transaction failed';
  }

  // Convert technical errors to user-friendly messages
  const errorMappings = {
    'User rejected the request': 'You cancelled the transaction in your wallet',
    'user rejected transaction': 'You cancelled the transaction in your wallet',
    'User denied transaction signature': 'You cancelled the transaction in your wallet',
    'insufficient funds': 'You don\'t have enough funds to complete this transaction',
    'gas required exceeds allowance': 'Transaction requires more gas than available',
    'execution reverted': 'Transaction failed due to a contract error',
    'nonce too low': 'Transaction nonce conflict - please try again',
    'replacement transaction underpriced': 'Network congestion - please increase gas price',
    'transaction underpriced': 'Gas price too low - please increase gas price',
    'network error': 'Network connection issue - please check your internet',
    'timeout': 'Transaction timed out - please try again',
    'invalid address': 'The wallet address provided is not valid',
    'ens resolution failed': 'Could not resolve the ENS name - please check spelling',
  };

  // Check for mapped errors (case insensitive)
  const lowerMessage = message.toLowerCase();
  for (const [key, value] of Object.entries(errorMappings)) {
    if (lowerMessage.includes(key.toLowerCase())) {
      return value;
    }
  }

  // Clean up common technical terms
  message = message
    .replace(/0x[a-fA-F0-9]+/g, '[Contract]') // Replace contract addresses
    .replace(/\d+\.\d+e[+-]?\d+/g, '[Amount]') // Replace scientific notation
    .replace(/revert/gi, 'failed')
    .replace(/vm exception/gi, 'transaction error')
    .replace(/out of gas/gi, 'insufficient gas')
    .replace(/\[object Object\]/gi, 'transaction error');

  // Capitalize first letter and ensure it ends with a period
  message = message.charAt(0).toUpperCase() + message.slice(1);
  if (!message.endsWith('.') && !message.endsWith('!') && !message.endsWith('?')) {
    message += '.';
  }

  return message;
};

export default function WithdrawTerminal({
  tokenSymbol,
  availableAmount,
  streamRate,
  totalAmount,
  tokenDecimals,
  chainId,
  streamContractAddress,
  streamContractAbi,
  streamId,
  sender,
  recipient,
  streamStatus
}: WithdrawTerminalProps) {
  const [withdrawAmount, setWithdrawAmount] = useState("0");
  const [sliderValue, setSliderValue] = useState([0]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Enhanced overlay state
  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');
  
  const { toast } = useToast();
  
  const connectedChainId = useChainId()
  const {openChainModal, chainModalOpen} = useChainModal()

  const chain = useGetStreamChain(chainId as number);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Safe parsing of available amount with proper precision handling
  const available = useMemo(() => {
    const parsed = safeParseFloat(availableAmount);
    return Math.max(0, parsed); // Ensure non-negative
  }, [availableAmount]);
  
  const maxWithdraw = available;
  
  // Calculate percentage with safe number handling
  const percentage = useMemo(() => {
    const withdrawNum = safeParseFloat(withdrawAmount);
    if (withdrawNum <= 0 || available <= 0) return 0;
    
    const percent = (withdrawNum / available) * 100;
    return Math.min(Math.max(percent, 0), 100); // Clamp between 0-100
  }, [withdrawAmount, available]);
  
  // Quick amount buttons
  const quickAmounts = [25, 50, 75, 100];
  
  const handleQuickAmount = (percent: number) => {
    if (available <= 0) {
      setWithdrawAmount("0");
      setSliderValue([0]);
      return;
    }
    
    const calculatedAmount = (available * percent) / 100;
    const safeAmount = safeFormatNumber(calculatedAmount, 10);
    
    setWithdrawAmount(safeAmount);
    setSliderValue([percent]);
  };

  const handleSliderChange = (value: number[]) => {
    const percent = value[0];
    setSliderValue([percent]);
    
    if (available <= 0) {
      setWithdrawAmount("0");
      return;
    }
    
    const calculatedAmount = (available * percent) / 100;
    const safeAmount = safeFormatNumber(calculatedAmount, 10);
    
    setWithdrawAmount(safeAmount);
  };

  const handleAmountChange = (value: string) => {
    // Clean and validate input
    const cleanValue = value.replace(/[^0-9.]/g, '');
    
    // Handle empty input
    if (!cleanValue || cleanValue === '.') {
      setWithdrawAmount("0");
      setSliderValue([0]);
      return;
    }
    
    // Validate decimal places
    const parts = cleanValue.split('.');
    if (parts.length > 2) return; // Invalid: multiple decimal points
    
    // Limit decimal places to token decimals
    if (parts[1] && parts[1].length > (tokenDecimals || 18)) {
      return;
    }
    
    const numValue = safeParseFloat(cleanValue);
    
    // Clamp to available amount
    if (numValue > available) {
      const clampedAmount = safeFormatNumber(available, 10);
      setWithdrawAmount(clampedAmount);
      setSliderValue([100]);
      return;
    }
    
    setWithdrawAmount(cleanValue);
    
    // Update slider percentage
    if (available > 0) {
      const percent = Math.min((numValue / available) * 100, 100);
      setSliderValue([Math.max(percent, 0)]);
    }
  };

  // Enhanced overlay close function
  const closeOverlay = () => {
    if (!overlayType?.includes('pending')) {
      setOverlayType(null);
      setOverlayMessage('');
      setOverlayTxHash('');
    }
  };

  const copyToClipboard = useCallback(async (text: string, type: string) => {
    try {
        await navigator.clipboard.writeText(text);
        toast({
            title: "Copied",
            description: `${type} copied successfully!`,
            variant: "default"
        });
        } catch (err) {
        toast({
            title: "Error",
            description: `Failed to copy ${type}!`,
            variant: "destructive"
        });
        }
    }, [toast]);

  // Enhanced Status Overlay Component
  const StatusOverlay: React.FC = () => {
    if (!overlayType) return null;

    const getOverlayConfig = () => {
      switch (overlayType) {
        case 'withdraw-pending':
          return {
            icon: ArrowDownToLine,
            iconClass: "w-12 h-12 text-crypto-cyan drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-crypto-cyan/30 via-crypto-cyan/20 to-crypto-cyan/10 border-crypto-cyan/40",
            title: "Processing Withdrawal",
            subtitle: `Withdrawing ${safeFormatNumber(safeParseFloat(withdrawAmount), 6)} ${tokenSymbol}`,
            description: "Your withdrawal request is being processed on the blockchain. This may take a few moments depending on network conditions.",
            showClose: false,
            showRetry: false,
            primaryColor: "crypto-cyan",
            bgGradient: "from-crypto-cyan/20 via-crypto-cyan/10 to-transparent",
            pulseColor: "crypto-cyan",
            showAnimation: true
          };
        case 'withdraw-success':
          return {
            icon: CheckCircle,
            iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
            title: "Withdrawal Successful!",
            subtitle: `${tokenSymbol} Withdrawal from Stream #${streamId} complete`,
            description: "Your withdrawal has been completed successfully. The tokens have been transferred to your wallet and should appear shortly.",
            showClose: true,
            showRetry: false,
            primaryColor: "emerald-400",
            bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
            pulseColor: "emerald-400",
            showAnimation: false
          };
        case 'withdraw-error':
          return {
            icon: AlertTriangle,
            iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
            title: "Withdrawal Failed",
            subtitle: "Unable to Process Withdrawal",
            description: overlayMessage || 'The withdrawal transaction failed. Please check your balance and try again.',
            showClose: true,
            showRetry: true,
            primaryColor: "red-400",
            bgGradient: "from-red-400/20 via-red-400/10 to-transparent",
            pulseColor: "red-400",
            showAnimation: false
          };
        default:
          return null;
      }
    };

    const config = getOverlayConfig();
    if (!config) return null;

    const { 
      icon: Icon, 
      iconClass, 
      iconBg, 
      title, 
      subtitle, 
      description, 
      showClose, 
      showRetry, 
      primaryColor,
      bgGradient,
      pulseColor,
      showAnimation
    } = config;

    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 p-4">
        <div 
          ref={overlayRef}
          className="relative text-center space-y-8 p-8 rounded-3xl bg-card/90 backdrop-blur-xl border border-border/30 shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          {/* Animated Background Gradient */}
          <div 
            className={`absolute inset-0 bg-gradient-to-br ${bgGradient} pointer-events-none`}
            style={{
              animation: showAnimation ? 'pulse 3s ease-in-out infinite' : undefined
            }}
          />
          
          {/* Subtle grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }} />

          {/* Header with close button */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex justify-center flex-1">
              <div className={`relative p-6 rounded-2xl ${iconBg} border-2 backdrop-blur-sm`}>
                {showAnimation && (
                  <Loader2 className="absolute inset-2 w-10 h-10 text-white/20 animate-spin" />
                )}
                <Icon className={iconClass} />
                
                {/* Enhanced pulsing ring effects for pending states */}
                {showAnimation && (
                  <>
                    <div 
                      className={`absolute inset-0 rounded-2xl border-2 animate-ping opacity-40 border-${pulseColor}`}
                    />
                    <div 
                      className={`absolute inset-[-4px] rounded-2xl border animate-ping opacity-20 border-${pulseColor}`}
                      style={{ 
                        animationDelay: '0.5s',
                        animationDuration: '2s'
                      }}
                    />
                  </>
                )}
                
                {/* Success celebration glow */}
                {overlayType?.includes('success') && (
                  <div 
                    className={`absolute inset-0 rounded-2xl opacity-30 blur-xl animate-pulse bg-${primaryColor}`}
                  />
                )}
              </div>
            </div>
            
            {showClose && (
              <button
                onClick={closeOverlay}
                className="p-3 rounded-xl hover:bg-muted/20 transition-all duration-300 border border-border/20 backdrop-blur-sm relative z-10 group"
                type="button"
              >
                <X className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            )}
          </div>

          {/* Content with improved spacing and typography */}
          <div className="space-y-4 relative z-10">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                {title}
              </h1>
              <p className="text-lg text-foreground/90 font-medium">
                {subtitle}
              </p>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm max-w-sm mx-auto px-2">
              {description}
            </p>
          </div>

          {/* Transaction Hash Display */}
          {overlayTxHash && (
                <div className="relative z-10">
                    <div className="p-6 bg-gradient-to-br from-muted/20 via-muted/10 to-transparent rounded-2xl border border-border/20 backdrop-blur-sm">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <div className={`w-3 h-3 rounded-full animate-pulse bg-emerald-400`} />
                            <p className="text-sm text-muted-foreground font-medium">Transaction Hash</p>
                        </div>
                        
                        {/* Transaction Hash with Copy Button */}
                        <div className="relative group mb-4">
                            <div className="flex items-center gap-2 p-3 bg-muted/20 rounded-lg border border-border/10">
                                <p className="text-xs font-mono flex-1 break-all text-center">
                                    {overlayTxHash}
                                </p>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => copyToClipboard(overlayTxHash, "transaction hash")}
                                    className="p-2 h-auto hover:bg-muted/30"
                                >
                                    <Copy className="w-3 h-3" />
                                </Button>
                            </div>
                        </div>
                        
                        {/* View on Block Explorer Button */}
                        {chain?.blockExplorerUrl && (
                            <Button 
                                variant="outline" 
                                className="w-full bg-muted/10 border-border/30 hover:bg-muted/20"
                            >
                                <Link 
                                    href={`${chain.blockExplorerUrl}/tx/${overlayTxHash}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                        View on {chain?.name} Explorer
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
          )}

          {/* Enhanced Progress Animation for Pending States */}
          {showAnimation && (
            <div className="space-y-6 relative z-10">
              {/* Floating dots animation */}
              <div className="flex justify-center items-center space-x-4">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full bg-${pulseColor}`}
                    style={{
                      opacity: 0.6,
                      animation: `bounce 1.4s ease-in-out infinite`,
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>
              
              {/* Animated progress bar */}
              <div className="w-full bg-muted/20 rounded-full h-2 overflow-hidden backdrop-blur-sm border border-border/10">
                <div 
                  className={`h-full rounded-full animate-pulse relative overflow-hidden bg-${pulseColor}`}
                  style={{
                    width: '75%',
                    transition: 'width 3s ease-out'
                  }}
                >
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>
              </div>

              {/* Status text for pending operations */}
              <p className="text-xs text-muted-foreground/80 animate-pulse">
                Processing withdrawal on blockchain...
              </p>
            </div>
          )}

          {/* Success Celebration Effects */}
          {overlayType?.includes('success') && (
            <div className="relative z-10">
              <div className="flex justify-center space-x-2 mb-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full animate-bounce bg-${primaryColor}`}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      animationDuration: '1.2s'
                    }}
                  />
                ))}
              </div>
              
              {/* Success message */}
              <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-emerald-400/5 to-emerald-500/10 rounded-xl border border-emerald-400/20">
                <p className="text-emerald-300 text-sm font-medium">
                  ✨ Withdrawal completed successfully!
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons with Enhanced Styling */}
          {(showClose || showRetry) && (
            <div className="flex gap-4 pt-2 relative z-10">
              {showRetry && (
                <Button
                  onClick={() => {
                    closeOverlay();
                    withdrawFromStream();
                  }}
                  className="flex-1 bg-gradient-primary hover:opacity-90 text-white shadow-xl hover:shadow-2xl transition-all duration-300 py-6 rounded-xl border border-primary/20"
                >
                  <RefreshCw className="w-5 h-5 mr-3" />
                  Try Again
                </Button>
              )}
              
              {showClose && (
                <Button
                  onClick={closeOverlay}
                  variant="outline"
                  className={`${showRetry ? 'flex-1' : 'w-full'} bg-muted/10 border-border/30 hover:bg-muted/20 transition-all duration-300 py-6 rounded-xl backdrop-blur-sm hover:border-primary/30`}
                >
                  {overlayType?.includes('success') ? 'Continue' : 'Close'}
                </Button>
              )}
            </div>
          )}

          {/* Floating Particles for Success States */}
          {overlayType?.includes('success') && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={`absolute w-1 h-1 rounded-full opacity-60 bg-${primaryColor}`}
                  style={{
                    left: `${15 + (i * 7)}%`,
                    top: `${25 + (i % 4) * 15}%`,
                    animation: `float ${2.5 + (i % 3)}s ease-in-out infinite`,
                    animationDelay: `${i * 0.15}s`
                  }}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* Custom CSS animations */}
        <style jsx>{`
          @keyframes float {
            0%, 100% { 
              transform: translateY(0px) translateX(0px) rotate(0deg); 
              opacity: 0.6; 
            }
            25% {
              transform: translateY(-8px) translateX(2px) rotate(90deg);
              opacity: 0.8;
            }
            50% { 
              transform: translateY(-12px) translateX(-2px) rotate(180deg); 
              opacity: 0.4; 
            }
            75% {
              transform: translateY(-6px) translateX(1px) rotate(270deg);
              opacity: 0.7;
            }
          }
          
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
          
          .animate-shimmer {
            animation: shimmer 2s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  };

  // Safe calculation of withdrawable amount for blockchain
  const withdrawableAmount = useMemo(() => {
    try {
      const withdrawNum = safeParseFloat(withdrawAmount);
      if (withdrawNum <= 0) return "0";
      
      // Use a more conservative approach to avoid precision issues
      const safeWithdrawAmount = safeFormatNumber(withdrawNum, tokenDecimals || 18);
      return parseUnits(safeWithdrawAmount, tokenDecimals);
    } catch (error) {
      console.warn('Error calculating withdrawable amount:', error);
      return "0";
    }
  }, [withdrawAmount, tokenDecimals]);

  const { 
      data: streamWithdrawalTxHash,
      error: streamWithdrawalTxError,
      isPending: streamWithdrawalTxPending, 
      isError: streamWithdrawalHasError,
      isSuccess: withdrawalSuccess,
      writeContractAsync: submitNewWithdrawalTxAsync
    } = useWriteContract()

  const {
      data: streamWithdrawalWaitData,
      error: streamWithdrawalWaitError,
      isError: streamWithdrawalWaitHasError,
      isSuccess: streamWithdrawalWaitItDone,
      isPending: streamWithdrawalWaitIsPending,
      isLoading: streamWithdrawalWaitIsLoading,
      status: streamWithdrawalWaitStatus,
      failureReason: streamWithdrawalWaitFailureReason
  } = useWaitForTransactionReceipt({
      hash: streamWithdrawalTxHash,
  });

  const withdrawFromStream = async() => {
    const withdrawNum = safeParseFloat(withdrawAmount);
    
    if (!withdrawAmount || withdrawNum <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid withdrawal amount",
        variant: "destructive",
      });
      return;
    }

    if (withdrawNum > available) {
      toast({
        title: "Insufficient Balance",
        description: "Withdrawal amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }

    try {
      // Show pending overlay
      setOverlayType('withdraw-pending');
      setOverlayTxHash('');
      setOverlayMessage('');
      setIsProcessing(true);

      await submitNewWithdrawalTxAsync({
        address: streamContractAddress as `0x${string}`,
        abi: streamContractAbi,
        functionName: "withdrawFromStream",
        chainId: chainId,
        args: [streamId as number, withdrawableAmount.toString()],
      }).then(async(response: any) => {
        setOverlayTxHash(response);
        
        // Reset form on successful submission
        setWithdrawAmount("0");
        setSliderValue([0]);
        
        // Wait for transaction confirmation
        const receipt = await response;
        if (receipt) {
          setOverlayType('withdraw-success');
        }
      }).catch((error: any) => {
        const userFriendlyError = parseWagmiError(error);
        setOverlayMessage(userFriendlyError);
        setOverlayType('withdraw-error');
      });
    } catch(error: any) {
      setOverlayMessage(parseWagmiError(error));
      setOverlayType('withdraw-error');
    } finally {
      setIsProcessing(false);
    }
  }

  // Watch for withdrawal transaction status changes
  useEffect(() => {
    if (streamWithdrawalWaitItDone && overlayType === 'withdraw-pending') {
      setOverlayType('withdraw-success');
    }
    if (streamWithdrawalWaitHasError && overlayType === 'withdraw-pending') {
      setOverlayMessage(parseWagmiError(streamWithdrawalWaitError));
      setOverlayType('withdraw-error');
    }
  }, [streamWithdrawalWaitItDone, streamWithdrawalWaitHasError, streamWithdrawalWaitError, overlayType]);

  return (
    <>
      <Card className="bg-gradient-cosmic border-crypto-cyan/20 shadow-glow">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-xl">
            <ArrowDownToLine className="w-6 h-6 text-crypto-cyan" />
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              Withdraw
            </span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Market Info Bar */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-lg bg-black/20 border border-crypto-cyan/20">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                <DollarSign className="w-3 h-3" />
                Available
              </div>
              <div className="font-mono text-lg font-bold text-crypto-cyan">
                {safeFormatNumber(available, 6)} {tokenSymbol}
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                <Zap className="w-3 h-3" />
                Rate
              </div>
              <div className="font-mono text-lg font-bold text-crypto-orange">
                {streamRate} {tokenSymbol}/s
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
                <Clock className="w-3 h-3" />
                Status
              </div>
              <div className="flex items-center justify-center gap-1">
                  <Badge className={`${
                    streamStatus == StreamStatus.Created ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/50" :
                    streamStatus == StreamStatus.Streaming ? "bg-green-500/20 text-green-400 border-green-500/50" :
                    streamStatus == StreamStatus.Ended ? "bg-blue-500/20 text-blue-400 border-blue-500/50" :
                    streamStatus == StreamStatus.Cancelled ? "bg-red-500/20 text-red-400 border-red-500/50" :
                              "bg-yellow-500/20 text-yellow-400 border-yellow-500/50"
                    }`}>
                    {formatStreamStatus(streamStatus)}
                  </Badge>         
              </div>
            </div>
          </div>

          {/* Amount Input Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Withdrawal Amount</label>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calculator className="w-3 h-3" />
                Max: {safeFormatNumber(available, 6)} {tokenSymbol}
              </div>
            </div>
            
            <div className="relative">
              <Input
                type="number"
                placeholder="0.00"
                value={withdrawAmount === "0" ? "" : withdrawAmount}
                onChange={(e) => handleAmountChange(e.target.value || "0")}
                className="h-14 text-2xl font-mono bg-black/40 border-crypto-cyan/30 focus:border-crypto-cyan pr-20"
                step="0.000001"
                max={available}
                min="0"
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground font-mono">
                {tokenSymbol}
              </div>
            </div>

            {/* Percentage Display */}
            {percentage > 0 && (
              <div className="flex items-center justify-center gap-2 text-sm">
                <span className="font-mono text-crypto-cyan flex flex-row items-center gap-1">
                  {safeFormatNumber(percentage, 2)} <Percent className="w-4 h-4 text-crypto-cyan" /> of available balance
                </span>
              </div>
            )}
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {quickAmounts.map((percent) => (
              <Button
                key={percent}
                variant="outline"
                size="sm"
                onClick={() => handleQuickAmount(percent)}
                className="h-12 bg-muted/10 border-crypto-cyan/30 hover:bg-crypto-cyan/20 hover:border-crypto-cyan transition-all duration-200"
              >
                <div className="text-center">
                  <div className="font-bold">{percent}%</div>
                </div>
              </Button>
            ))}
          </div>

          {/* Amount Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Amount Selector</span>
              <span className="font-mono text-crypto-cyan">{Math.round(sliderValue[0])}%</span>
            </div>
            <Slider
              value={sliderValue}
              onValueChange={handleSliderChange}
              max={100}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0 {tokenSymbol}</span>
              <span>{safeFormatNumber(available, 6)} {tokenSymbol}</span>
            </div>
          </div>

          {/* Transaction Preview */}
          {withdrawAmount && safeParseFloat(withdrawAmount) > 0 && (
            <div className="p-4 rounded-lg bg-crypto-cyan/5 border border-crypto-cyan/20 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-crypto-cyan">
                <TrendingDown className="w-4 h-4" />
                Transaction Preview
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Amount to withdraw:</span>
                  <div className="font-mono font-bold">{safeFormatNumber(safeParseFloat(withdrawAmount), 6)} {tokenSymbol}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Remaining Available:</span>
                  <div className="font-mono font-bold">
                    {safeFormatNumber(available - safeParseFloat(withdrawAmount), 6)} {tokenSymbol}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Network:</span>
                  <div className="flex flex-row justify-start items-center gap-2">
                    <Image src={chain?.logoUri as string} alt="chainLogo" width={25} height={25} className="rounded-full h-5 w-5" />
                    <span className="font-mono">{chain?.name as string}</span>
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Stream ID:</span>
                  <div className="font-mono font-bold">#{streamId}</div>
                </div>
              </div>
            </div>
          )}

          {/* Execute Button */}
          <Button
            onClick={connectedChainId != chainId as number ? openChainModal : withdrawFromStream}
            disabled={!withdrawAmount || safeParseFloat(withdrawAmount) <= 0 || safeParseFloat(withdrawAmount) > available || isProcessing || streamWithdrawalTxPending || streamWithdrawalWaitIsLoading}
            className="w-full h-14 text-lg font-bold bg-gradient-primary hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isProcessing || streamWithdrawalTxPending || streamWithdrawalWaitIsLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Processing Withdrawal...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {
                  connectedChainId != chainId as number ? `Switch to ${chain?.name as string}` : (
                    <>
                      <ArrowDownToLine className="w-5 h-5" />
                      Execute Withdrawal
                    </>
                  )
                }
              </div>
            )}
          </Button>

          {/* Security Notice */}
          <div className="flex items-start gap-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
            <Shield className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-blue-300">
              <p className="font-medium mb-1">Important:</p>
              <p>Make sure you're withdrawing the correct amount. Gas fees will be deducted from your wallet balance.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Overlay */}
      <StatusOverlay />
    </>
  );
}