"use client"

import { useEffect, useState, useMemo, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button";
import { Square, ArrowDownToLine, CheckCircle, AlertTriangle, Loader2, RefreshCw, X, ExternalLink, Copy, ArrowLeft  } from "lucide-react"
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
import { useToast } from "@/hooks/use-toast";
import { ChainProps } from "@/lib/constants/chains"
import Link from "next/link"
import { useChainModal } from "@rainbow-me/rainbowkit";
import { useRouter } from "next/navigation"

type OverlayType = 'cancellation-pending' | 'cancellation-success' | 'cancellation-error' | null;
interface CancelStreamProps{
    disabled: boolean;
    streamContractAddress?: string;
    streamContractAbi?: any;
    streamId?: number;
    chain?: ChainProps
}

export function CancelStream({
    disabled, 
    streamContractAddress, 
    streamContractAbi, 
    streamId, 
    chain
}: CancelStreamProps){
   
    const [isProcessing, setIsProcessing] = useState(false);
    const [overlayType, setOverlayType] = useState<OverlayType>(null);
    const [overlayTxHash, setOverlayTxHash] = useState<string>('');
    const [overlayMessage, setOverlayMessage] = useState<string>('');

    const router = useRouter();
    const { toast } = useToast();
    const {openChainModal, chainModalOpen} = useChainModal()
    const connectedChainId = useChainId()
    
    const overlayRef = useRef<HTMLDivElement>(null);
    const [redirectCountdown, setRedirectCountdown] = useState(0);
    const countdownRef = useRef<NodeJS.Timeout | null>(null);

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

    const closeOverlay = () => {
        if (!overlayType?.includes('pending')) {
            setOverlayType(null);
            setOverlayMessage('');
            setOverlayTxHash('');
        }
    };

    const StatusOverlay: React.FC = () => {
        if (!overlayType) return null;
    
        const getOverlayConfig = () => {
            switch (overlayType) {
                case 'cancellation-pending':
                return {
                    icon: ArrowDownToLine,
                    iconClass: "w-12 h-12 text-crypto-cyan drop-shadow-lg",
                    iconBg: "bg-gradient-to-br from-crypto-cyan/30 via-crypto-cyan/20 to-crypto-cyan/10 border-crypto-cyan/40",
                    title: "Processing Stream Cancellation",
                    subtitle: `Cancelling Stream #${streamId}`,
                    description: "Your stream cancellation request is being processed on the blockchain. This may take a few moments depending on network conditions.",
                    showClose: false,
                    showRetry: false,
                    primaryColor: "crypto-cyan",
                    bgGradient: "from-crypto-cyan/20 via-crypto-cyan/10 to-transparent",
                    pulseColor: "crypto-cyan",
                    showAnimation: true
                };
                case 'cancellation-success':
                return {
                    icon: CheckCircle,
                    iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
                    iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
                    title: "Cancellation Successful!",
                    subtitle: `Stream #${streamId} Cancelled`,
                    description: "Your cancellation has been completed successfully.",
                    showClose: false,
                    showRetry: false,
                    primaryColor: "emerald-400",
                    bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
                    pulseColor: "emerald-400",
                    showAnimation: false
                };
                case 'cancellation-error':
                return {
                    icon: AlertTriangle,
                    iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
                    iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
                    title: "Cancellation Failed",
                    subtitle: "Unable to Process Stream Cancellation",
                    description: overlayMessage || 'The cancellation transaction failed. Please check back later and try again.',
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
                // <div className="relative z-10">
                //   <div className="p-6 bg-gradient-to-br from-muted/20 via-muted/10 to-transparent rounded-2xl border border-border/20 backdrop-blur-sm">
                //     <div className="flex items-center justify-center gap-3 mb-4">
                //       <div className={`w-3 h-3 rounded-full animate-pulse bg-${pulseColor}`} />
                //       <p className="text-sm text-muted-foreground font-medium">Transaction Hash</p>
                //     </div>
                //     <div className="relative group">
                //       <p className="text-xs font-mono text-center break-all bg-gradient-to-r from-muted/30 via-muted/20 to-muted/30 p-4 rounded-lg border border-border/10">
                //         <span className={`text-${pulseColor}`}></span>
                //       </p>
                //       <Button className="">
                //         <Link href={`${chain?.blockExplorerUrl}/tx/${overlayTxHash}`} target="_blank" className="flex flex-row items-center justify-center gap-2">
                //            <p className="text-xs font-mono text-center break-all bg-gradient-to-r from-muted/30 via-muted/20 to-muted/30 p-4 rounded-lg border border-border/10">
                //                 <span className={`text-${pulseColor}`}>View Transaction</span>
                //             </p>
                //             <ExternalLink />
                //         </Link>
                //       </Button>
                //       <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                //     </div>
                //   </div>
                // </div>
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
                    Processing stream cancellation on blockchain...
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
                      ✨ Stream cancelled successfully!
                    </p>
                  </div>
                </div>
              )}
    
              {/* Action Buttons with Enhanced Styling */}
              {/* {(showClose || showRetry) && (
                <div className="flex gap-4 pt-2 relative z-10">
                  {showRetry && (
                    <Button
                      onClick={() => {
                        closeOverlay();
                        handleCancelStreamTx();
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
              )} */}

              {overlayType === 'cancellation-success' && (
                    <div className="space-y-4 relative z-10">
                        {/* Countdown Display */}
                        <div className="text-center p-4 bg-gradient-to-r from-muted/10 via-muted/5 to-muted/10 rounded-xl border border-border/20">
                            <p className="text-sm text-muted-foreground mb-2">
                                Auto-redirecting to dashboard in
                            </p>
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
                                    <span className="text-white font-bold">{redirectCountdown}</span>
                                </div>
                                <span className="text-muted-foreground">seconds</span>
                            </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex gap-4">
                            <Button
                                onClick={() => {
                                    if (countdownRef.current) {
                                        clearInterval(countdownRef.current);
                                    }
                                    router.push('/dashboard');
                                }}
                                className="flex-1 bg-gradient-primary hover:opacity-90 text-white shadow-xl hover:shadow-2xl transition-all duration-300"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Go to Dashboard Now
                            </Button>
                            
                            <Button
                                onClick={() => {
                                    if (countdownRef.current) {
                                        clearInterval(countdownRef.current);
                                        setRedirectCountdown(0);
                                    }
                                }}
                                variant="outline"
                                className="px-6 bg-muted/10 border-border/30 hover:bg-muted/20"
                            >
                                Cancel Auto-redirect
                            </Button>
                        </div>
                    </div>
                )}

                {overlayType === 'cancellation-error' && (
                    <div className="flex gap-4 pt-2 relative z-10">
                        <Button
                            onClick={() => {
                                closeOverlay();
                                handleCancelStreamTx();
                            }}
                            className="flex-1 bg-gradient-primary hover:opacity-90 text-white shadow-xl hover:shadow-2xl transition-all duration-300 py-6 rounded-xl border border-primary/20"
                        >
                            <RefreshCw className="w-5 h-5 mr-3" />
                            Try Again
                        </Button>
                        
                        <Button
                            onClick={closeOverlay}
                            variant="outline"
                            className="flex-1 bg-muted/10 border-border/30 hover:bg-muted/20 transition-all duration-300 py-6 rounded-xl backdrop-blur-sm hover:border-primary/30"
                        >
                            Close
                        </Button>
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

    const { 
        data: cancelStreamTxHash,
        error: cancelStreamTxError,
        isPending: cancelStreamTxPending, 
        isError: cancelStreamHasError,
        isSuccess: cancelStreamSuccess,
        writeContractAsync: submitCancelStreamTxAsync
        } = useWriteContract()

    const {
        data: cancelStreamWaitData,
        error: cancelStreamWaitError,
        isError: cancelStreamWaitHasError,
        isSuccess: cancelStreamWaitItDone,
        isPending: cancelStreamWaitIsPending,
        isLoading: cancelStreamWaitIsLoading,
        status: cancelStreamWaitStatus,
        failureReason: cancelStreamWaitFailureReason
    } = useWaitForTransactionReceipt({
        hash: cancelStreamTxHash,
    });

    const handleCancelStreamTx = async() =>{
        try{
            setIsProcessing(true);
            setOverlayType('cancellation-pending');

            await submitCancelStreamTxAsync({
                address: streamContractAddress as `0x${string}`,
                abi: streamContractAbi,
                functionName: "cancelStream",
                chainId: chain?.id as number,
                args: [streamId as number],
            }).then(async(response: any) => {
                setOverlayTxHash(response);
                            
                // Wait for transaction confirmation
                const receipt = await response;
                if (receipt) {
                    setOverlayType('cancellation-success');

                    let countdown = 10;
                    setRedirectCountdown(countdown);

                    countdownRef.current = setInterval(() => {
                        countdown -= 1;
                        setRedirectCountdown(countdown);
                        
                        if (countdown <= 0) {
                            if (countdownRef.current) {
                                clearInterval(countdownRef.current);
                            }
                            router.push('/dashboard');
                        }
                    }, 1000);
            }
            }).catch((error: any) => {
                const userFriendlyError = parseWagmiError(error);
                setOverlayMessage(userFriendlyError);
                setOverlayType('cancellation-error');
            });
        }catch(error: any){
            setOverlayMessage(parseWagmiError(error));
            setOverlayType('cancellation-error');
        }finally{
            setIsProcessing(false);
        }
    }
    
    // Cleanup countdown on unmount:
    useEffect(() => {
        return () => {
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        };
    }, []);

    return (
        <>
            <Button 
                variant="destructive" 
                disabled={disabled || isProcessing || cancelStreamTxPending || cancelStreamWaitIsLoading }
                onClick={connectedChainId != chain?.id  as number ? openChainModal : handleCancelStreamTx}
            >
                {isProcessing || cancelStreamTxPending || cancelStreamWaitIsLoading ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Processing cancellation...
                    </div>
                    ):(
                        <>
                            {
                                connectedChainId != chain?.id as number ? `Switch to ${chain?.name as string}` : (
                                <>
                                    <Square className="w-4 h-4 mr-2" />
                                    Cancel Stream
                                </>
                                )
                            }
                        </>
                    )
                }
            </Button>

            <StatusOverlay />
        </>
    )
}