'use client';

import { useCallback, useMemo, useState, useEffect, ChangeEventHandler, HTMLProps, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  ArrowRight, 
  Calendar, 
  DollarSign, 
  Settings, 
  Zap, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  AlertTriangle, 
  RefreshCw, 
  Shield, 
  Coins, 
  FileText,
  Copy,
  ExternalLink,
  Plus,
  Users 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { ChainProps, SUPPORTED_CHAINS } from "@/lib/constants/chains"
import Image from "next/image";
import { useActiveStreamContract, useActiveStreamContractByChainId, useContract, useGetContractByChainId } from "@/hooks/useActiveStreamContract";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast as sonnerToast } from "sonner";
import { Zero, MaxUint256 } from "@ethersproject/constants";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import erc20ABI from "@/lib/constants/abis/erc20";
import { bigNumberToHumanFormat, bigNumberToRoundedHumanFormat } from "@/lib/utils";
import { BigNumberInput } from 'big-number-input';
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useChainModal } from "@rainbow-me/rainbowkit";
import { normalize } from 'viem/ens'
import { StreamDraft } from "@/helpers/stream";
import { ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { formatTokenAmount } from "@/utils/formatters";
import Link from "next/link"
import { useGetStreamChain } from "@/hooks/useGetStreamChain";
import { handleStreamCompletion } from "@/app/actions/streams";
import { useAuth } from "@/hooks/use-auth";

interface CustomDateInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id: string;
}

type CalendarType = 'start' | 'end' | null;

type OverlayType = 'approval-pending' | 'approval-success' | 'approval-error' | 'stream-pending' | 'stream-success' | 'stream-error' | null;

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

export default function NewStreamEnhanced() {
  const [streamType, setStreamType] = useState<"payment" | "vesting" | "salary">("payment");
  const activeChainId = useChainId()
  const [selectedChainId, setSelectedChainId] = useState<number>(activeChainId)
  const [tokens, setTokens] = useState<TokenItem[]>(getTokens(selectedChainId))

  const [recipient, setRecipient ] = useState<string>("")
  const [resolvedAddress, setResolvedAddress] = useState<string>("")
  const [amount, setAmount] = useState<string>("")
  const [token, setSelectedToken] = useState<TokenItem|undefined>(tokens[0])
  const [selectedTokenAddress, setSelectedTokenAddress] = useState<string>("")
  const [description, setDescription] = useState<string>("")

  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")

  const [tokenAllowance, setTokenAllowance] = useState<BigNumber>(Zero);
  const [tokenBalance, setTokenBalance] = useState<string>("0");

  const [isTokenSelected, setIsTokenSelected] = useState<boolean>(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [streamRates, setStreamRates] = useState<{
    perSecond: string;
    perHour: string;
    perDay: string;
  }>({ perSecond: '0', perHour: '0', perDay: '0' });

  const [showCalendar, setShowCalendar] = useState<CalendarType>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('12:00');

  // Enhanced overlay state
  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');

  const [activeStreamContract, activeStreamContractAbi] = useActiveStreamContractByChainId(selectedChainId)
  const {address: currentUserAddress} = useAccount()
  const { session } = useAuth()

  const erc20ContractInterface: Contract = useGetContractByChainId(false, erc20ABI, selectedChainId, token?.value)

  const DEFAULT_ERC20_DECIMALS = 18;

  const initialChain = SUPPORTED_CHAINS.find((chain) => chain.id == selectedChainId);

  const [selectedChain, setSelectedChain] = useState<ChainProps>(initialChain as ChainProps)

  const { toast } = useToast();

  const {openChainModal, chainModalOpen} = useChainModal()

  const calendarRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDaysInMonth = (date: Date): (Date | null)[] => {
    const year: number = date.getFullYear();
    const month: number = date.getMonth();
    const firstDay: Date = new Date(year, month, 1);
    const lastDay: Date = new Date(year, month + 1, 0);
    const daysInMonth: number = lastDay.getDate();
    const startingDayOfWeek: number = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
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

  const formatDisplayDate = (dateTimeString: string): string => {
    if (!dateTimeString) return '';
    const date: Date = new Date(dateTimeString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateTimeLocal = (date: Date, time: string): string => {
    if (!date || !time) return '';
    const year: number = date.getFullYear();
    const month: string = String(date.getMonth() + 1).padStart(2, '0');
    const day: string = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T${time}`;
  };

  // Fixed handleDateSelect function
  const handleDateSelect = (date: Date): void => {
    const formattedDateTime: string = formatDateTimeLocal(date, selectedTime);
    
    if (showCalendar === 'start') {
      setStartDate(formattedDateTime);
    } else if (showCalendar === 'end') {
      setEndDate(formattedDateTime);
    }
    
    setShowCalendar(null);
  };

  const navigateMonth = (direction: number): void => {
    setCurrentMonth(prev => {
      const newDate: Date = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  }

  const isToday = (date: Date | null): boolean => {
    const today: Date = new Date();
    return date !== null && 
          date.getDate() === today.getDate() && 
          date.getMonth() === today.getMonth() && 
          date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date | null): boolean => {
    if (!date) return false;
    const selectedDate: Date | null = showCalendar === 'start' ? 
      (startDate ? new Date(startDate) : null) : 
      (endDate ? new Date(endDate) : null);
    
    return selectedDate !== null && 
          date.getDate() === selectedDate.getDate() && 
          date.getMonth() === selectedDate.getMonth() && 
          date.getFullYear() === selectedDate.getFullYear();
  };

  const isPastDate = (date: Date | null): boolean => {
    if (!date) return false;
    const today: Date = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    const checkDate: Date = new Date(date);
    checkDate.setHours(0, 0, 0, 0); // Reset time to start of day
    return checkDate < today;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCalendar(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Enhanced overlay close function
  const closeOverlay = () => {
    if (!overlayType?.includes('pending')) {
      setOverlayType(null);
      setOverlayMessage('');
      setOverlayTxHash('');
    }
  };

  // Fixed CustomDateInput component
  const CustomDateInput: React.FC<CustomDateInputProps> = ({ label, value, onChange, error, id }) => {
    const handleClick = (): void => {
      if (id === 'startDate') {
        setShowCalendar('start');
        // Set currentMonth to show current date selection or today
        if (value) {
          setCurrentMonth(new Date(value));
        } else {
          setCurrentMonth(new Date());
        }
      } else if (id === 'endDate') {
        setShowCalendar('end');
        // Set currentMonth to show current date selection or today
        if (value) {
          setCurrentMonth(new Date(value));
        } else {
          setCurrentMonth(new Date());
        }
      }
    };

    return (
      <div className="space-y-2">
        <Label htmlFor={id} className="text-foreground">
          {label}
        </Label>
        <div 
          className="relative cursor-pointer group"
          onClick={handleClick}
        >
          <div className="w-full px-3 py-2 bg-muted/20 border border-border/50 rounded-md hover:border-primary/50 group-hover:bg-muted/30 transition-all duration-200 flex items-center justify-between">
            <span className={`text-sm ${value ? 'text-foreground' : 'text-muted-foreground'}`}>
              {value ? formatDisplayDate(value) : 'Select date and time'}
            </span>
            <Calendar className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
        </div>
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}
      </div>
    );
  };

  const CalendarOverlay: React.FC = () => {
    if (!showCalendar) return null;

    const days: (Date | null)[] = getDaysInMonth(currentMonth);

    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-50">
        <div 
          ref={calendarRef}
          className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-md mx-4"
        >
          {/* Header with close button */}
          <div className="flex items-center justify-between">
            <div className="flex justify-center flex-1">
              <div className="p-4 rounded-full bg-gradient-primary/20 border border-primary/30">
                <Calendar className="w-8 h-8 text-primary" />
              </div>
            </div>
            <button
              onClick={() => setShowCalendar(null)}
              className="p-1 rounded-full hover:bg-muted/20 transition-colors"
              type="button"
            >
              <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
            </button>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Select {showCalendar === 'start' ? 'Start' : 'End'} Date
            </h2>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between px-4">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 rounded-full hover:bg-muted/20 transition-colors border border-border/30"
              type="button"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            
            <h3 className="text-lg font-semibold text-foreground">
              {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 rounded-full hover:bg-muted/20 transition-colors border border-border/30"
              type="button"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="space-y-4">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1">
              {weekdays.map((day: string) => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((date: Date | null, index: number) => (
                <button
                  key={index}
                  onClick={() => date && !isPastDate(date) && handleDateSelect(date)}
                  disabled={!date || isPastDate(date)}
                  type="button"
                  className={`
                    p-3 text-sm rounded-lg transition-all duration-200 border
                    ${!date ? 'invisible' : ''}
                    ${isPastDate(date) 
                      ? 'border-border/20 text-muted-foreground/50 cursor-not-allowed bg-muted/10' 
                      : isToday(date) 
                        ? 'bg-gradient-primary/20 border-primary/50 text-primary font-semibold shadow-glow hover:bg-gradient-primary/30' 
                        : 'border-border/30 hover:bg-muted/20 hover:border-primary/30 text-foreground'
                    }
                    ${isSelected(date) && !isPastDate(date)
                      ? 'bg-primary text-white font-semibold border-primary shadow-glow' 
                      : ''
                    }
                  `}
                >
                  {date ? date.getDate() : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Time Selection */}
          <div className="space-y-4 p-4 bg-muted/10 rounded-lg border border-border/30">
            <div className="flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Time</span>
            </div>
            
            <input
              type="time"
              value={selectedTime}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedTime(e.target.value)}
              className="w-full px-3 py-2 bg-muted/20 border border-border/50 rounded-md focus:border-primary text-foreground text-sm text-center"
            />
          </div>

          {/* Loading dots animation */}
          <div className="pt-2">
            <div className="flex justify-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              <div 
                className="w-2 h-2 bg-primary/60 rounded-full animate-pulse" 
                style={{animationDelay: '0.2s'}}
              ></div>
              <div 
                className="w-2 h-2 bg-primary/30 rounded-full animate-pulse" 
                style={{animationDelay: '0.4s'}}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Enhanced Status Overlay Component
  const StatusOverlay: React.FC = () => {
    if (!overlayType) return null;

    const getOverlayConfig = () => {
      switch (overlayType) {
        case 'approval-pending':
          return {
            icon: Shield,
            iconClass: "w-12 h-12 text-crypto-cyan drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-crypto-cyan/30 via-crypto-cyan/20 to-crypto-cyan/10 border-crypto-cyan/40",
            title: "Approving Token Access",
            subtitle: `Granting ${token?.text || 'Token'} Permission`,
            description: "Please confirm the transaction in your wallet. This allows our streaming contract to transfer tokens on your behalf when creating streams.",
            showClose: false,
            showRetry: false,
            primaryColor: "crypto-cyan",
            bgGradient: "from-crypto-cyan/20 via-crypto-cyan/10 to-transparent",
            pulseColor: "crypto-cyan",
            showAnimation: true
          };
        case 'approval-success':
          return {
            icon: CheckCircle,
            iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
            title: "Token Access Approved",
            subtitle: `${token?.text || 'Token'} Ready for Streaming`,
            description: "Perfect! Token approval completed successfully. You can now create your stream with confidence.",
            showClose: true,
            showRetry: false,
            primaryColor: "emerald-400",
            bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
            pulseColor: "emerald-400",
            showAnimation: false
          };
        case 'approval-error':
          return {
            icon: AlertTriangle,
            iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
            title: "Approval Failed",
            subtitle: "Unable to Grant Token Permission",
            description: overlayMessage || 'The token approval failed. Please try again.',
            showClose: true,
            showRetry: true,
            primaryColor: "red-400",
            bgGradient: "from-red-400/20 via-red-400/10 to-transparent",
            pulseColor: "red-400",
            showAnimation: false
          };
        case 'stream-pending':
          return {
            icon: Coins,
            iconClass: "w-12 h-12 text-crypto-orange drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-crypto-orange/30 via-crypto-orange/20 to-crypto-orange/10 border-crypto-orange/40",
            title: "Creating Your Stream",
            subtitle: "Broadcasting to Blockchain",
            description: "Your token stream is being created and deployed to the blockchain. This process may take a few moments depending on network conditions.",
            showClose: false,
            showRetry: false,
            primaryColor: "crypto-orange",
            bgGradient: "from-crypto-orange/20 via-crypto-orange/10 to-transparent",
            pulseColor: "crypto-orange",
            showAnimation: true
          };
        case 'stream-success':
          return {
            icon: Zap,
            iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
            title: "Stream Created Successfully!",
            subtitle: "Your Stream is Now Live",
            description: "Congratulations! Your token stream has been deployed successfully and is now active. Recipients can immediately start receiving tokens according to your schedule.",
            showClose: true,
            showRetry: false,
            primaryColor: "emerald-400",
            bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
            pulseColor: "emerald-400",
            showAnimation: false
          };
        case 'stream-error':
          return {
            icon: AlertTriangle,
            iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
            title: "Stream Creation Failed",
            subtitle: "Unable to Create Stream",
            description: overlayMessage || 'Stream creation failed. Please verify your inputs and try again.',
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
                        {selectedChain?.blockExplorerUrl && (
                            <Button 
                                variant="outline" 
                                className="w-full bg-muted/10 border-border/30 hover:bg-muted/20"
                            >
                                <Link 
                                    href={`${selectedChain.blockExplorerUrl}/tx/${overlayTxHash}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-2 w-full"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                        View on {selectedChain?.name} Explorer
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
                    width: overlayType === 'approval-pending' ? '65%' : '85%',
                    transition: 'width 3s ease-out'
                  }}
                >
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>
              </div>

              {/* Status text for pending operations */}
              <p className="text-xs text-muted-foreground/80 animate-pulse">
                {overlayType === 'approval-pending' 
                  ? 'Awaiting wallet confirmation...' 
                  : 'Processing on blockchain...'
                }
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
                  ✨ Transaction completed successfully!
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
                    if (overlayType === 'approval-error') {
                      handleAssetApproval();
                    } else if (overlayType === 'stream-error') {
                      createStream();
                    }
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

  const isENSName = useMemo(() => {
    return recipient.endsWith('.eth') && recipient.length > 4;
  }, [recipient]);

  const isValidAddress = useMemo(() => {
    return isAddress(recipient);
  }, [recipient]);

  const {
    data: ensResolvedAddress,
    error: ensError,
    isLoading: ensLoading,
    isSuccess: ensResolved
  } = useEnsAddress({
    name: isENSName ? normalize(recipient) : undefined,
    chainId: selectedChainId,
    query: {
      enabled: isENSName && recipient.trim() !== '',
    }
  });

  useEffect(() => {
    if (isENSName && ensLoading && recipient.trim() !== '') {
      sonnerToast.loading(`Resolving ENS name "${recipient}"...`, {
        id: 'ens-resolving',
      });
    }
    
    if (isENSName && ensResolved && ensResolvedAddress && recipient.trim() !== '') {
      sonnerToast.success(`ENS resolved: ${recipient} → ${ensResolvedAddress.slice(0, 6)}...${ensResolvedAddress.slice(-4)}`, {
        id: 'ens-resolving',
      });
    }
    
    if (isENSName && ensError && recipient.trim() !== '') {
      sonnerToast.error(`Failed to resolve ENS name "${recipient}". Please ensure the ens name is on the selected chain, check your spelling or use a direct wallet address.`, {
        id: 'ens-resolving',
      });
    }
  }, [isENSName, ensLoading, ensResolved, ensResolvedAddress, ensError, recipient]);

  useEffect(() => {
    if (isENSName && ensResolved && ensResolvedAddress) {
      setResolvedAddress(ensResolvedAddress);
    } else if (isValidAddress) {
      setResolvedAddress(recipient);
    } else {
      setResolvedAddress("");
    }
  }, [ensResolvedAddress, ensResolved, isENSName, isValidAddress, recipient]);

  const getFinalRecipientAddress = useCallback(() => {
    if (isENSName && ensResolvedAddress) {
      return ensResolvedAddress;
    }
    if (isValidAddress) {
      return recipient;
    }
    return "";
  }, [isENSName, ensResolvedAddress, isValidAddress, recipient]);

  const humanTokenBalance = useCallback((): string => {
      return token ? bigNumberToHumanFormat(tokenBalance, token?.decimals) : "";
  }, [token, tokenBalance]);

  const handleChainSelection = useCallback((value:string) =>{
    if(!value) return;

    setIsTokenSelected(false)

    const chain = parseInt(value)
    setSelectedChainId(chain)
    setAmount("")

    const chainValue = SUPPORTED_CHAINS.find((chainData) => chainData.id == chain);
    setSelectedChain(chainValue as ChainProps);
    
    const tokens = getTokens(chain);

    setTokens(tokens)

    setSelectedToken(tokens[0])

    setSelectedTokenAddress(tokens[0].id)

  },[])

  const handleAssetSelection = useCallback((value: string) =>{
    if(!value) return;

    setSelectedTokenAddress(value)

    const chainAssets = getTokens(selectedChainId);

    const token = chainAssets.find((token) => token.id.toLowerCase() == value.toLowerCase())

    if(token != undefined){
      setSelectedToken(token)
      setIsTokenSelected(true)
    }
  },[selectedChainId])

  const validateForm = useCallback((): boolean => {
      const newErrors: Record<string, string> = {};

      const finalAddress = getFinalRecipientAddress();
      
      if (!recipient) {
        newErrors.recipient = "Please enter a recipient address or ENS name";
      } else if (isENSName) {
        if (ensLoading) {
          newErrors.recipient = "Resolving ENS name...";
        } else if (ensError || !ensResolvedAddress) {
          newErrors.recipient = "Invalid ENS name or resolution failed";
        }
      } else if (!isAddress(recipient)) {
        newErrors.recipient = "Please enter a valid Ethereum address or ENS name";
      }

      if (!amount || parseFloat(amount) <= 0) {
        newErrors.amount = "Please enter a valid amount greater than 0";
      }

      if (!token) {
        newErrors.token = "Please select a token";
      }

      if (!startDate) {
        newErrors.startDate = "Please select a start date";
      }

      if (!endDate) {
        newErrors.endDate = "Please select an end date";
      }

      if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
        newErrors.endDate = "End date must be after start date";
      }

      if (startDate && new Date(startDate) <= new Date()) {
        newErrors.startDate = "Start date must be in the future";
      }

      if(parseFloat(amount) > parseFloat(tokenBalance)){
        newErrors.token = `Insufficient ${token?.text} balance`
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  }, [recipient, amount, token, startDate, endDate, getFinalRecipientAddress, isENSName, ensLoading, ensError, ensResolvedAddress, tokenBalance]);

  const getStreamRates = useMemo(() => {
      if (!amount || !startDate || !endDate || !token) {
        return { perSecond: "0", perHour: "0", perDay: "0" };
      }

      const start = new Date(startDate).getTime();
      const end = new Date(endDate).getTime();
      const durationSeconds = (end - start) / 1000;

      if (durationSeconds <= 0) return { perSecond: "0", perHour: "0", perDay: "0" };

      const totalAmount = parseFloat(amount);
      const perSecond = totalAmount / durationSeconds;
      const perHour = perSecond * 3600;
      const perDay = perSecond * 86400;

      return {
        perSecond: parseFloat(perSecond.toString()) > 0 ? (parseFloat(perSecond.toString()) / Math.pow(10, token.decimals)).toFixed(6).toString() : "0",
        perHour: parseFloat(perHour.toString()) > 0 ? (parseFloat(perHour.toString()) / Math.pow(10, token.decimals)).toFixed(4).toString() : "0",
        perDay: parseFloat(perDay.toString()) > 0 ? (parseFloat(perDay.toString()) / Math.pow(10, token.decimals)).toFixed(2).toString() : "0"
      };
  }, [amount, startDate, endDate, token]);

  const handleSaveDraft = useCallback(() => {
      const draftData = {
        recipient,
        resolvedAddress: getFinalRecipientAddress(),
        amount,
        token,
        description,
        startDate,
        endDate,
        streamType,
        chainId: selectedChainId,
      };

      // Note: In a real implementation, you'd want to store this in a database or context
      // For now, we'll just show a success message
      sonnerToast.success("Draft saved successfully!");
  }, [recipient, getFinalRecipientAddress, amount, token, description, startDate, endDate, streamType, selectedChainId]);

  const handleSaveDrafts = useCallback(() => {
     const draftData = {
      recipient,
      resolvedAddress: getFinalRecipientAddress(),
      amount,
      token,
      description,
      startDate,
      endDate,
      streamType,
      chainId: selectedChainId,
    };

    // Note: In a real implementation, you'd want to store this in a database or context
    toast({
      title: `Success`,
      description: `Draft saved successfully!`,
      variant: "default"
    })
  }, [recipient, getFinalRecipientAddress, amount, token, description, startDate, endDate, streamType, selectedChainId]);

  const calculateSafeStreamDeposit = useCallback((streamAmountBn: BigNumber, totalSeconds: BigNumber): BigNumber => {
    let deposit: BigNumber;
    if(streamAmountBn <= BigNumber.from('0') || 
        totalSeconds <= BigNumber.from('0') || 
        totalSeconds == undefined || 
          streamAmountBn == undefined)
      {
          deposit = BigNumber.from('0')
      }else{
          deposit = streamAmountBn.sub(streamAmountBn > BigNumber.from('0') ? streamAmountBn.mod(totalSeconds) : BigNumber.from('0'));
      }
      return deposit
  },[])

  const {
    data: tokenApprovalTxHash, 
    isPending: approveLoading,
    isError: approvalHasError,
    isIdle: approveIsIdle,
    isSuccess: approveIsSuccess,
    error: approvalError,
    writeContract: submitApprovalRequest,
    writeContractAsync: submitApprovalRequestAsync
  } = useWriteContract()

  const {
    data: approvalWaitData,
    error: approvalWaitError,
    isError: approvalWaiHasError,
    isSuccess: approvalWaitItDone,
    isPending: approvalWaitIsPending,
    isLoading: approvalWaitIsLoading,
    status: approvalWaitStatus,
    failureReason: approvalWaitFailureReason
  } = useWaitForTransactionReceipt({
      hash: tokenApprovalTxHash,
  });

  // Enhanced approval handler with better error handling
  const handleAssetApproval = () => {
    try {
      // Show pending overlay
      setOverlayType('approval-pending');
      setOverlayTxHash('');
      setOverlayMessage(''); // Clear previous messages

      submitApprovalRequestAsync({
        address: token?.value as `0x${string}`,
        abi: erc20ABI,
        functionName: 'approve',
        chainId: selectedChainId,
        args: [activeStreamContract as `0x${string}`, amount],
      }).then(async(response) => {
        setOverlayTxHash(response);
        
        // Wait for transaction receipt
        const receipt = await response;
        if (receipt) {
          setOverlayType('approval-success');
          
          // Update balances and allowances
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);
          setTokenBalance(newTokenBalance);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, activeStreamContract);
          setTokenAllowance(newTokenAllowance);
        }
      }).catch((error: any) => {
        const userFriendlyError = parseWagmiError(error);
        setOverlayMessage(userFriendlyError);
        setOverlayType('approval-error');
      });
    } catch (error: any) {
      setOverlayMessage(parseWagmiError(error));
      setOverlayType('approval-error');
    }
  };

  // Watch for approval transaction status changes
  useEffect(() => {
    if (approvalWaitItDone && overlayType === 'approval-pending') {
      setOverlayType('approval-success');
    }
    if (approvalWaiHasError && overlayType === 'approval-pending') {
      setOverlayMessage(parseWagmiError(approvalWaitError));
      setOverlayType('approval-error');
    }
  }, [approvalWaitItDone, approvalWaiHasError, approvalWaitError, overlayType]);

    const streamStartTime: BigNumber = BigNumber.from(Math.floor(startDate ? new Date(startDate).getTime() / 1000 : 0));
    const streamStopTime: BigNumber = BigNumber.from(Math.floor(endDate ? new Date(endDate).getTime() / 1000: 0));
    const totalSeconds: BigNumber = streamStopTime.sub(streamStartTime);
    const streamAmountBn: BigNumber = BigNumber.from(amount ? amount: 0);

    const streamDeposit = calculateSafeStreamDeposit(streamAmountBn, totalSeconds)

    const { 
      data: streamCreationTxHash,
      error: streamCreationTxError,
      isPending: streamCreationTxPending, 
      isError: streamCreationHasError,
      isSuccess: streamCreated,
      writeContractAsync: submitNewStreamTxAsync
    } = useWriteContract()

    const {
      data: streamWaitData,
      error: streamWaitError,
      isError: streamWaitHasError,
      isSuccess: streamWaitItDone,
      isPending: streamWaitIsPending,
      isLoading: streamWaitIsLoading,
      status: streamWaitStatus,
      failureReason: streamWaitFailureReason
  } = useWaitForTransactionReceipt({
      hash: streamCreationTxHash,
  });

  // Enhanced stream creation handler with better error handling
  const createStream = () => {
    if (!validateForm()) {
      toast({
        title: "Error",
        description: "Please check that all fields are filled correctly",
        variant: "destructive"
      });
      return;
    }

    const finalRecipientAddress = getFinalRecipientAddress();

    try {
      // Show pending overlay
      setOverlayType('stream-pending');
      setOverlayTxHash('');
      setOverlayMessage(''); // Clear previous messages

      submitNewStreamTxAsync({
        address: activeStreamContract as `0x${string}`,
        abi: activeStreamContractAbi,
        functionName: "createStream",
        chainId: selectedChainId,
        args: [finalRecipientAddress, streamDeposit.toString(), token?.value as `0x${string}`, streamStartTime.toString(), streamStopTime.toString()],
      }).then(async(response: any) => {
        setOverlayTxHash(response);
        
        // Reset form on successful submission
        setAmount("0");
        setRecipient("");
        setStartDate("");
        setEndDate("");
        
        // Wait for transaction confirmation
        const receipt = await response;
        if (receipt) {
          const _amount = parseUnits(amount, token?.decimals as number);

          //const value = parseFloat(amount) > 0 ? (parseFloat(amount) / (10 ** token?.decimals as number)) : 0;

          await handleStreamCompletion({
            txHash: receipt,
            fromAddress: session?.address!,
            toAddress: finalRecipientAddress,
            amount: parseFloat(amount.toString()), //_amount
            tokenAddress: token?.value!,
            chainId: selectedChainId,
            streamStartTime: streamStartTime.toNumber(),
            streamStopTime: streamStopTime.toNumber(),
          });

          setOverlayType('stream-success');
          
          // Update balances and allowances
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);
          setTokenBalance(newTokenBalance);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, activeStreamContract);
          setTokenAllowance(newTokenAllowance);
        }
      }).catch((error: any) => {
        const userFriendlyError = parseWagmiError(error);
        setOverlayMessage(userFriendlyError);
        setOverlayType('stream-error');
      });
    } catch (error: any) {
      setOverlayMessage(parseWagmiError(error));
      setOverlayType('stream-error');
    }
  };

  // Watch for stream transaction status changes
  useEffect(() => {
    if (streamWaitItDone && overlayType === 'stream-pending') {
      setOverlayType('stream-success');
    }
    if (streamWaitHasError && overlayType === 'stream-pending') {
      setOverlayMessage(parseWagmiError(streamWaitError));
      setOverlayType('stream-error');
    }
  }, [streamWaitItDone, streamWaitHasError, streamWaitError, overlayType]);

    useEffect(() => {    
      const controller: AbortController = new AbortController();
  
      async function getTokenInfo(): Promise<void> {
        if(!activeChainId || !session?.address) { return };
  
        if(!token || token == undefined){return;}
              
        try{
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);
  
          if (controller.signal.aborted) {return;}
          
          setTokenBalance(newTokenBalance);
  
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, activeStreamContract);
  
          if (controller.signal.aborted) {
              return;
          }
                  
          setTokenAllowance(newTokenAllowance);
        }catch(error){
          if (!controller.signal.aborted) {
            console.error("Error while reading token info", error);
          }
        }
  
      }
      void getTokenInfo()
  
    return () => {
        controller.abort();
      };
  }, [activeChainId, session?.address, erc20ContractInterface, activeStreamContract, token]);

  useEffect(() => {
    setStreamRates(getStreamRates);
  }, [getStreamRates]);

  const renderRecipientStatus = () => {
    if (!recipient.trim()) return null;

    if (isENSName) {
      if (ensLoading) {
        return (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Resolving ENS name...
          </div>
        );
      }
      
      if (ensError || !ensResolvedAddress) {
        return (
          <div className="flex items-center gap-2 text-sm text-red-500 mt-2">
            <AlertCircle className="w-4 h-4" />
            Failed to resolve ENS name
          </div>
        );
      }
      
      if (ensResolvedAddress) {
        return (
          <div className="space-y-1 mt-2">
            <div className="flex items-center gap-2 text-sm text-green-500">
              <CheckCircle className="w-4 h-4" />
              ENS resolved successfully
            </div>
            <div className="text-xs text-muted-foreground font-mono">
              {ensResolvedAddress}
            </div>
          </div>
        );
      }
    }

    if (isValidAddress) {
      return (
        <div className="flex items-center gap-2 text-sm text-green-500 mt-2">
          <CheckCircle className="w-4 h-4" />
          Valid address
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2 flex flex-row items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Create New Payment
            </h1>
            <p className="text-muted-foreground">
              Set up real-time token streaming for payments, vesting, or salary distribution.
            </p>
        </div>

        <Button>
          
          <Link 
            href="/dashboard/streams/create/batch"
            className="flex flex-row justify-center items-center gap-2"
            >
            <Users className="w-5 h-5"/>
              Create Batch Streams
          </Link>
        </Button>
      </div>

      {/* Stream Type Selection */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="text-xl text-foreground flex items-center gap-2">
            <Zap className="w-5 h-5 text-crypto-cyan" />
            Stream Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => setStreamType("payment")}
              className={`p-4 rounded-lg border transition-all duration-300 text-left ${
                streamType === "payment" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50"
              }`}
            >
              <h3 className="font-semibold text-foreground mb-2">Linear Payment</h3>
              <p className="text-sm text-muted-foreground">Stream tokens linearly over a specified duration, in real-time</p>
            </button>
            
            <button
              onClick={() => setStreamType("vesting")}
              disabled
              className={`p-4 rounded-lg border transition-all duration-300 text-left relative overflow-hidden ${
                streamType === "vesting" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50 opacity-75"
              }`}
            >
             <div className="flex flex-row justify-between items-start">
                <h3 className="font-semibold text-foreground mb-2">Token Vesting</h3>
                <div className="relative">
                  <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium px-3 py-1 text-xs shadow-lg border-0 animate-pulse">
                    Coming Soon
                  </Badge>
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full blur-sm opacity-50 -z-10"></div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Create vesting schedules with cliffs</p>
              <div className="absolute inset-0 bg-background/20 backdrop-blur-[0.5px] pointer-events-none"></div>
            </button>
            
            <button
              onClick={() => setStreamType("salary")}
              disabled
              className={`p-4 rounded-lg border transition-all duration-300 text-left relative overflow-hidden ${
                streamType === "salary" 
                  ? "border-primary bg-primary/10 shadow-glow" 
                  : "border-border/50 hover:border-primary/50 opacity-75"
              }`}
            >
               <div className="flex flex-row justify-between items-start">
                <h3 className="font-semibold text-foreground mb-2">Recurring Salary</h3>
                <div className="relative">
                  <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium px-3 py-1 text-xs shadow-lg border-0 animate-pulse">
                    Coming Soon
                  </Badge>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full blur-sm opacity-50 -z-10"></div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Set up continuous salary payments</p>
              <div className="absolute inset-0 bg-background/20 backdrop-blur-[0.5px] pointer-events-none"></div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Stream Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Basic Configuration */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-xl text-foreground flex items-center gap-2">
              <Settings className="w-5 h-5 text-crypto-orange" />
              Basic Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="recipient" className="text-foreground">
                Recipient Address or ENS Name
              </Label>
              <Input 
                id="recipient"
                placeholder="0x742d35cc6abf4f1a... or vitalik.eth" 
                onChange={(e) => setRecipient(e.target.value)}
                value={recipient}
                className={`bg-muted/20 border-border/50 focus:border-primary ${
                  errors.recipient ? 'border-red-500' : ''
                }`}
              />
              {errors.recipient && (
                <p className="text-sm text-red-500">{errors.recipient}</p>
              )}
              {renderRecipientStatus()}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="chain" className="text-foreground">Chain</Label>
                <Select onValueChange={(e) => handleChainSelection(e)} defaultValue={selectedChainId.toString()}>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Select chain" />
                  </SelectTrigger>
                  <SelectContent>
                    {
                      SUPPORTED_CHAINS.filter((chain) => chain.isActive == true).map((chain) =>(
                        <SelectItem key={chain.id} value={chain.id.toString()}>
                          <div className="flex flex-row items-start gap-2">
                            <Image 
                                src={chain.logoUri as string} 
                                alt="chainLogo" 
                                width={25} 
                                height={25} 
                                className="rounded-full"
                            />
                              {chain.name}
                          </div>
                        </SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="token" className="text-foreground">Token</Label>
                <Select onValueChange={(e) => handleAssetSelection(e)}>
                  <SelectTrigger className="bg-muted/20 border-border/50">
                    <SelectValue placeholder="Select token" />
                  </SelectTrigger>
                  <SelectContent>
                    {
                      tokens.map((token) =>(
                        <SelectItem key={token.id} value={token.id}>
                          <div className="flex flex-row items-start gap-2">
                            <Image 
                              src={token.image} 
                              alt="tokenLogo" 
                              width={25} 
                              height={25} 
                              className="rounded-full"
                          />
                            {token.text}
                          </div>
                        </SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
                {
                  isTokenSelected && (
                    <div className="flex flex-row justify-between">
                      <small className="bg-gradient-primary bg-clip-text text-transparent">Balance:</small> 
                      <small className="bg-gradient-primary bg-clip-text text-transparent">
                        {humanTokenBalance()} {token?.text}
                      </small>
                    </div>
                  )
                }
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="text-foreground">Total Amount</Label>
              <BigNumberInput           
                value={amount}
                onChange={(e) => setAmount(e)}
                decimals={token?.decimals || DEFAULT_ERC20_DECIMALS}
                renderInput={(props: HTMLProps<HTMLInputElement>) => (
                  <Input
                    value={String(props.value)} 
                    placeholder={"Enter token Amount"} 
                    onChange={props.onChange as ChangeEventHandler<HTMLInputElement>} 
                    className="bg-muted/20 border-border/50 focus:border-primary"
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Description (Optional)</Label>
              <Textarea 
                id="description"
                onChange={(e) => setDescription(e.target.value)}
                value={description}
                placeholder="Payment for services rendered..."
                className="bg-muted/20 border-border/50 focus:border-primary resize-none"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Stream Timing */}
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-xl text-foreground flex items-center gap-2">
              <Calendar className="w-5 h-5 text-crypto-pink" />
              Stream Duration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <CustomDateInput
                id="startDate"
                label="Start Date"
                value={startDate}
                onChange={(value: string) => setStartDate(value)}
                error={errors.startDate}
              />

              <CustomDateInput
                id="endDate"
                label="End Date"
                value={endDate}
                onChange={(value: string) => setEndDate(value)}
                error={errors.endDate}
              />
            </div>

            {streamType === "vesting" && (
              <div className="space-y-4 p-4 bg-muted/10 rounded-lg border border-border/30">
                <h4 className="font-medium text-foreground">Vesting Parameters</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cliffPeriod" className="text-foreground">Cliff Period</Label>
                    <Input 
                      id="cliffPeriod"
                      placeholder="30 days" 
                      className="bg-muted/20 border-border/50 focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vestingPeriod" className="text-foreground">Vesting Period</Label>
                    <Input 
                      id="vestingPeriod"
                      placeholder="365 days" 
                      className="bg-muted/20 border-border/50 focus:border-primary"
                    />
                  </div>
                </div>
              </div>
            )}
      {/**Stream Preview */}
        <div className="relative overflow-hidden">
        {/* Subtle background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-transparent to-accent/[0.02] rounded-xl" />
        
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
            
            {/* Stream Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs font-medium text-emerald-400">Ready</span>
            </div>
            </div>

            {/* Main Stream Info Grid */}
            <div className="space-y-4 mb-6">
            
            {/* Recipient Section */}
            <div className="flex items-start justify-between p-4 bg-muted/30 rounded-lg border border-border/30">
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
            </div>

            {/* Token & Chain Info */}
            <div className="grid grid-cols-2 gap-4">
                {/* Token Amount */}
                <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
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
                </div>

                {/* Chain Info */}
                <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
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
            <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
                <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-primary" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Streaming Rate</span>
                </div>
                
                {/* Flow indicator */}
                <div className="flex items-center gap-1">
                    {[...Array(3)].map((_, i) => (
                    <div
                        key={i}
                        className="w-1 h-1 bg-primary rounded-full animate-pulse"
                        style={{
                        animationDelay: `${i * 0.2}s`,
                        animationDuration: '1.5s'
                        }}
                    />
                    ))}
                </div>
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
            </div>

            {/* Duration Timeline */}
            <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
                <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Duration</span>
                </div>
                
                {/* Duration badges */}
                {startDate && endDate ? (
                <div className="flex items-center gap-2 mb-4">
                    {(() => {
                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    const diffMs = end.getTime() - start.getTime();
                    
                    if (diffMs <= 0) return <span className="text-sm text-red-400">Invalid duration</span>;
                    
                    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                    
                    const parts = [];
                    if (days > 0) parts.push(
                        <span key="days" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
                        {days}d
                        </span>
                    );
                    if (hours > 0) parts.push(
                        <span key="hours" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
                        {hours}h
                        </span>
                    );
                    if (minutes > 0) parts.push(
                        <span key="minutes" className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
                        {minutes}m
                        </span>
                    );
                    
                    return parts.length > 0 ? parts : (
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium border border-primary/20">
                        &lt;1m
                        </span>
                    );
                    })()}
                </div>
                ) : (
                <div className="mb-4">
                    <span className="text-sm text-muted-foreground italic">Duration will appear when dates are set</span>
                </div>
                )}
                
                {/* Timeline Visual */}
                <div className="space-y-3">
                {/* Progress bar */}
                <div className="relative h-1.5 bg-muted/50 rounded-full overflow-hidden">
                    <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-primary/50 to-primary rounded-full" />
                </div>
                
                {/* Date range */}
                <div className="flex items-center justify-between text-sm">
                    <div>
                    <div className="font-medium text-foreground">
                        {startDate ? new Date(startDate).toLocaleDateString('en-US', { 
                        month: 'short', day: 'numeric', year: 'numeric' 
                        }) : "Start date"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {startDate ? new Date(startDate).toLocaleTimeString('en-US', { 
                        hour: '2-digit', minute: '2-digit', hour12: false 
                        }) : "--:--"}
                    </div>
                    </div>
                    
                    <div className="text-right">
                    <div className="font-medium text-foreground">
                        {endDate ? new Date(endDate).toLocaleDateString('en-US', { 
                        month: 'short', day: 'numeric', year: 'numeric' 
                        }) : "End date"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {endDate ? new Date(endDate).toLocaleTimeString('en-US', { 
                        hour: '2-digit', minute: '2-digit', hour12: false 
                        }) : "--:--"}
                    </div>
                    </div>
                </div>
                </div>
            </div>

            {/* Description (if provided) */}
            {description && (
                <div className="p-4 bg-muted/30 rounded-lg border border-border/30">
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
                <div className="font-semibold text-sm text-foreground capitalize">{streamType}</div>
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
        </div>
        </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {/* <Button 
          variant="outline" 
          className="px-8"
          onClick={handleSaveDrafts}
        >
          Save as Draft
        </Button> */}
        {
          tokenAllowance && amount && tokenAllowance.lt(BigNumber.from(amount)) && (
          <Button 
              onClick={selectedChainId && activeChainId != selectedChainId ? openChainModal: handleAssetApproval} 
              disabled={approveLoading || approvalWaitIsLoading || (isENSName && ensLoading) || parseFloat(amount) > parseFloat(tokenBalance)}
              className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow"
            >
                {
                    selectedChainId && activeChainId != selectedChainId ? `Switch to ${selectedChain.name}`:
                    isTokenSelected && parseFloat(amount) > parseFloat(tokenBalance) ? `Insufficient ${token?.text} balance` :
                    approvalWaitIsLoading ? "Processing..." : 
                    `Approve ${token?.text}`
                }
              
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          )
        }
          {
            tokenAllowance && amount && tokenAllowance.gt(BigNumber.from(amount)) && (
              <Button 
                onClick={selectedChainId && activeChainId != selectedChainId ? openChainModal: createStream}
                disabled={streamCreationTxPending || streamWaitIsLoading || (isENSName && ensLoading) || parseFloat(amount) > parseFloat(tokenBalance)}
                className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow"
              >
                {
                  selectedChainId && activeChainId != selectedChainId ? `Switch to ${selectedChain.name}` : 
                  isTokenSelected && amount && parseFloat(amount) > parseFloat(tokenBalance) ? `Insufficient ${token?.text} balance` :
                  streamWaitIsLoading ? "Processing..." : 
                  `Create Stream`
                }
              <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )
          }
      </div>

      {/* Overlays */}
      <CalendarOverlay />
      <StatusOverlay />
    </div>
  );
}