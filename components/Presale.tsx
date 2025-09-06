'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { 
  ArrowLeft, 
  Clock,
  TrendingUp,
  Activity,
  Users,
  BarChart3,
  ArrowDownToLine,
  Wallet,
  ArrowDownUp,
  CheckCircle2,
  Target,
  ChevronDown,
  Hourglass,
  X
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import Image from "next/image";
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import AJP_Token_Logo from "@/assets/images/ajira_pay_finance_logo.jpg"
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { WalletConnectButtonEnhanced } from "@/components/WalletConnectButtonEnhanced"
import { useChainModal } from "@rainbow-me/rainbowkit";
import { useAuth } from "@/hooks/use-auth";
import ETH_Token_Logo from "@/assets/images/ethereum-eth-logo.png"
import USDC_Token_Logo from "@/assets/images/usdc.png"
import USDT_Token_Logo from "@/assets/images/usdt_transparent.png"
import { AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS, AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS } from "@/helpers/addresses";
import Link from "next/link";
import {
  formatTokenAmount,
  formatStreamRate,
  formatDateTime,
  formatDuration,
  formatTimeRemaining as remainingTimeFormater,
  formatPercentage,
  formatAddress,
  formatStreamStatus,
  formatGas
} from "@/utils/formatters";
import { 
  getPresalePhaseDetails, 
  getPresaleStats, 
  getUserPresalePosition,
  getPresalePhasesWithData,
  PresalePhaseWithDataProps,
  getCurrentPresalePhase,
  CurrentPresalePhaseData,
  CurrentPresalePhaseApiResponse,
  PresaleBuyerPositionApiResponse
 } from "@/app/actions/presale";
import {
  useQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query'
import { BigNumber } from "@ethersproject/bignumber";
import { 
  useChainId, 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useAccount,
  useEnsAddress,
  useEnsName,
  type BaseError,
  useBalance
} from "wagmi";
import {BaseError as WagmiError} from "wagmi";
import { isAddress, parseUnits } from "ethers";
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
  ExternalLink 
} from "lucide-react";
import { 
  useActiveStreamContract, 
  useActiveStreamContractByChainId, 
  useContract, 
  useGetContractByChainId 
} from "@/hooks/useActiveStreamContract";
import { Zero, MaxUint256 } from "@ethersproject/constants";
import { usePresaleContract } from "@/hooks/presale/usePresaleContract";
import erc20ABI from "@/lib/constants/abis/erc20";
import { Contract, ContractInterface } from "@ethersproject/contracts";

type OverlayType = 'approval-pending' | 'approval-success' | 'approval-error' | 'buy-pending' | 'buy-success' | 'buy-error' | null;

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

// Presale configuration with 3 phases
interface ContributionProps{
  phase: number;
  phaseName: string;
  tokens: number;
  amount: number;
  currency: string;
  price: number;
  date: string;
  status: "active" | "upcoming" | "completed";
}

const PRESALE_PHASES = {
  1: {
    name: "Whitelist Phase",
    price: 0.10,
    status: "upcoming", // "active", "upcoming", "completed"
    allocation: 333333, 
    sold: 0,
    participants: 0,
    requirements: "Whitelist only",
    startTime: new Date('2025-09-05T13:00:00.000Z').getTime(), //Date.now() + (1 * 24 * 60 * 60 * 1000), // in 1 day
    endTime: new Date('2025-09-05T00:00:00.000Z').getTime(),//Date.now() + (5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  2: {
    name: "Public Phase 1",
    price: 0.20,
    status: "upcoming",
    allocation: 333333, // 
    sold: 0,
    participants: 0,
    requirements: "Public sale",
    startTime: new Date('2025-09-05T00:00:00.000Z').getTime(), // September 5th midnight UTC
    endTime: new Date('2025-09-06T00:00:00.000Z').getTime(), // September 6th midnight UTC (24 hours later)
  },
  3: {
    name: "Public Final Phase",
    price: 0.25,
    status: "upcoming", //completed
    allocation: 333334,
    sold: 0,
    participants: 0,
    requirements: "Public sale",
    startTime: new Date('2025-09-06T00:00:00.000Z').getTime(), // September 6th midnight UTC (immediately after Public Phase 1)
    endTime: new Date('2025-09-08T00:00:00.000Z').getTime(), // September 8th midnight UTC (48 hours later)
  }
};

const PAYMENT_TOKENS = {
  ETH: {
    symbol: "ETH",
    name: "Ethereum",
    decimals: 18,
    price: 2800, // USD price
    balance: 2.5432,
    logoUri: ETH_Token_Logo.src,
    active: true,
    isNative: true,
    address: ""
  },
  USDC: {
    symbol: "USDC",
    name: "USD Coin",
    decimals: 6,
    price: 1,
    balance: 1000,
    logoUri: USDC_Token_Logo.src,
    active: false,
    isNative: false,
    address: "0x176211869cA2b568f2A7D4EE941E073a821EE1ff"
  },
    USDT: {
    symbol: "USDT",
    name: "Tether USD",
    decimals: 6,
    price: 1,
    balance: 500,
    logoUri: USDT_Token_Logo.src,
    active: false,
    isNative: false,
    address: "0xA219439258ca9da29E9Cc4cE5596924745e12B93"
  }
};

// Mock user position data
const USER_POSITION = {
  totalTokensBought: 0,//15750.5,
  totalUsdContributed: 0,//3425.75,
  totalEthContributed: 0,//1.2345,
  totalUsdcContributed: 0,//2875.50,
  // contributions: [
  //   {
  //     phase: 1,
  //     phaseName: "Whitelist Phase",
  //     tokens: 0,//5000,
  //     amount: 0,//500,
  //     currency: "USDC",
  //     price: 0.10,
  //     date: "2024-08-25",
  //     status: "active"
  //   },
  //   {
  //     phase: 2,
  //     phaseName: "Phase 2",
  //     tokens: 0,//10750.5,
  //     amount: 0,//2150.10,
  //     currency: "USDC",
  //     price: 0.20,
  //     date: "2024-08-30",
  //     status: "upcoming"
  //   }
  // ],
  contributions: [],
  claimableTokens: 0,//5000, // From completed phase 1
  lockedTokens: 0,//10750.5, // From active phase 2
  nextClaimDate: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days from now
  vestingSchedule: [
    { 
      date: "TGE", 
      tokens: 0,//1500, 
      percentage: 25, 
      status: "claimable" 
    },
    { 
      date: "6-Months Linear Vesting", 
      tokens: 0,//1750, 
      percentage: 75, 
      status: "pending" 
    },
    // { 
    //   date: "Month 2", 
    //   tokens: 0,//1750, 
    //   percentage: 35, 
    //   status: "pending" 
    // }
  ]
};


const formatTimeRemaining = (timestamp: number) => {
  const now = Date.now();
  const diff = timestamp - now;
  
  if (diff <= 0) return "Pending";
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

const formatNumber = (num: number, decimals = 3) => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(decimals)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(decimals)}K`;
  return num.toLocaleString(undefined, { maximumFractionDigits: decimals });
};

export default function Presale() {
  const [payAmount, setPayAmount] = useState("");
  const [selectedPayToken, setSelectedPayToken] = useState("USDC");
  const [showTokenDropdown, setShowTokenDropdown] = useState(false);

  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');

  const [tokenAllowance, setTokenAllowance] = useState<BigNumber>(Zero);
  const [tokenBalance, setTokenBalance] = useState<string>("0");

  const {openChainModal, chainModalOpen} = useChainModal()
  const activeChainId = useChainId()
  const {isConnected, isAuthenticated, address: userWalletAddress} = useAuth()

  const queryClient = useQueryClient()

  const tgePrice = 0.35;

  const presaleChain = SUPPORTED_CHAINS.find((chain) => chain.alias === "linea");

  const {data: userEthBalance, error, isLoading: userEthBalanceLoading, isSuccess: isEthBalanceFetchSuccess} = useBalance()
  
  const lineaChainId = 59144;

  const currentPhase = useMemo(() => {
    return Object.entries(PRESALE_PHASES).find(([_, phase]) => phase.status === "active")?.[1] || PRESALE_PHASES[1];
  }, []);

  const getPaymentTokenAddress = useMemo((): string =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].address;
  },[selectedPayToken])

  const erc20ContractInterface: Contract = useGetContractByChainId(
    false, 
    erc20ABI, 
    lineaChainId, 
    getPaymentTokenAddress
  )
    
  const [presaleContract, presaleContractABI] = usePresaleContract();

  const receiveAmount = useMemo(() => {
    if (!payAmount || !currentPhase) return "0";
    
    const payTokenPrice = PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].price;
    const usdValue = parseFloat(payAmount) * payTokenPrice;
    const ajpTokens = usdValue / currentPhase.price;
    return ajpTokens.toFixed(6);
  }, [payAmount, selectedPayToken, currentPhase]);

  const bonusAmount = useMemo(() => {
    if (!payAmount || !currentPhase) return "0";
    
    const payTokenPrice = PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].price;
    const usdValue = parseFloat(payAmount) * payTokenPrice;
    const ajpTokens = usdValue / currentPhase.price;
    const bonusTokens = ajpTokens * 20 /100
    return bonusTokens.toFixed(6);
  }, [payAmount, selectedPayToken, currentPhase]);

  const totalAmountWithBonus = useMemo(() => {
    if (!receiveAmount || !currentPhase) return "0";
    
    return formatNumber(parseFloat(receiveAmount) + parseFloat(bonusAmount), 2)
  }, [receiveAmount, selectedPayToken, currentPhase, bonusAmount]);

  const totalTGEValue = useMemo(() => {
    if (!receiveAmount || !currentPhase) return "0";
    
    const amount = parseFloat(receiveAmount) + parseFloat(bonusAmount);
    return parseFloat(amount.toString()) * tgePrice;
  }, [receiveAmount, currentPhase, bonusAmount]);

  const totalRaised = useMemo(() => {
    return Object.values(PRESALE_PHASES).reduce((total, phase) => total + (phase.sold * phase.price), 0);
  }, []);

  const totalParticipants = useMemo(() => {
    return Object.values(PRESALE_PHASES).reduce((total, phase) => total + phase.participants, 0);
  }, []);

  const overallProgress = useMemo(() => {
    const totalAllocation = Object.values(PRESALE_PHASES).reduce((total, phase) => total + phase.allocation, 0);
    const totalSold = Object.values(PRESALE_PHASES).reduce((total, phase) => total + phase.sold, 0);
    return (totalSold / totalAllocation) * 100;
  }, []);

  const getTokenLogo = useMemo((): string =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].logoUri;
  },[selectedPayToken])

  const isTokenDisabled = useMemo((): boolean =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].active;
  },[selectedPayToken])

  const getTokenDecimals = useMemo(() =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].decimals;
  },[selectedPayToken])

  const getPhaseProgress = (phase: typeof PRESALE_PHASES[1]) => {
    return (phase.sold / phase.allocation) * 100;
  };

  const getOnchainPhaseProgress = (phase: CurrentPresalePhaseApiResponse) =>{
    if(isNaN(parseFloat(phase?.data?.totalTokensSold.toString() as string))){
      return 0;
    }

    if(parseFloat(phase?.data?.totalTokensSold.toString() as string) == 0){
      return 0;
    }
    return (parseFloat(phase?.data?.totalTokensSold?.toString() as string) / parseFloat(phase?.data?.allocation?.toString() as string)) * 100;
  }

  const getPhaseUsdRaised = (phase: typeof PRESALE_PHASES[1]) => {
    return phase.sold * phase.price;
  };

  const copyToClipboard = useCallback(async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      console.log(`${type} copied!`);
    } catch (err) {
      console.error(`Failed to copy ${type}`);
    }
  }, []);

  const getPhaseDetails = async() =>{
    return await getPresalePhaseDetails(0);
  }

  const fetchPresaleStats = async() =>{
    return await getPresaleStats()
  }

  const fetchPresaleBuyerPosition = async() =>{
    return await getUserPresalePosition(userWalletAddress as string)
  }

  const fetchPresalePhasesOverral = async() =>{
    return await getPresalePhasesWithData()
  }

  const fetchCurrentActivatePhaseData = async() =>{
    return await getCurrentPresalePhase()
  }

  const {
      data: presaleStatsData, 
      isError: presaleStatsIsError, 
      isPending: presaleStatsIsPending, 
      isLoading: presaleStatsIsLoading, 
      isSuccess: presaleStatssSuccess
    } = useQuery({
      queryKey: ['presaleStats'],
      queryFn: fetchPresaleStats,
      enabled: !!userWalletAddress
  })

  //console.log(presaleStatsData?.data);

  const {
      data: presalePhaseData, 
      isError, 
      isPending, 
      isLoading, 
      isSuccess
    } = useQuery({
      queryKey: ['presaleInfo'],
      queryFn: getPhaseDetails,
      enabled: !!userWalletAddress
    })
    
  //console.log(presalePhaseData?.data)

  const buyToken = async () =>{}

  const {
      data: presaleBuyerPositionData, 
      isError: presaleBuyerPositionIsError, 
      isPending: presalebuyerPositonIsPending, 
      isLoading: presaleBuyerPositionIsLoading, 
      isSuccess: presaleBuyerPositionIsSuccess
    } = useQuery({
      queryKey: ['presaleBuyerPosition'],
      queryFn: fetchPresaleBuyerPosition,
      enabled: !!userWalletAddress
  })

  const {
      data: presalePhasesData, 
      isError: presalePhasesIsError, 
      isPending: presalePhasesIsPending, 
      isLoading: presalePhasesIsLoading, 
      isSuccess: presalePhasesIsSuccess
    } = useQuery({
      queryKey: ['presalePhases'],
      queryFn: fetchPresalePhasesOverral,
      enabled: !!userWalletAddress
  })

  //console.log(presalePhasesData);
  //console.log(presalePhasesData)

  const {
      data: currentPresalePhaseData, 
      isError: currentPresaleIsError, 
      isPending: currentPresaleIsPending, 
      isLoading: currentPresaleIsLoading, 
      isSuccess: currentPresaleIsSuccess
    } = useQuery({
      queryKey: ['currentPresalePhase'],
      queryFn: fetchCurrentActivatePhaseData,
      enabled: !!userWalletAddress
  })

  const mutation = useMutation({
      mutationFn: buyToken,
      onSuccess: () =>{
        queryClient.invalidateQueries({
          queryKey: ['presaleInfo']
        })
      }
    })

  const getClaimableTokensAtTge = (buyerPosition: PresaleBuyerPositionApiResponse) =>{
    const totalPosition = buyerPosition?.data?.totalTokensBought.add(buyerPosition?.data?.totalTokenBonuses);
    const tgePercent = 25;
    const vestingPercent = 75;

    const tgeTotal = isNaN(parseFloat(totalPosition?.toString() as string)) ? 0 : totalPosition?.mul(tgePercent).div(100);
    const vestingTotal = isNaN(parseFloat(totalPosition?.toString() as string)) ? 0 : totalPosition?.sub(BigNumber.from(tgeTotal?.toString()));

    return {
      vestingTotal,
      tgeTotal
    }
  }

  const handlePurchase = () => {
    if (!isConnected) {
      return;
    }
    console.log(`Purchasing ${receiveAmount} AJP with ${payAmount} ${selectedPayToken}`);
  };

  const setMaxAmount = () => {
    const balance = PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].balance;
    //setPayAmount(balance.toString());
    setPayAmount((parseFloat(tokenBalance) / Math.pow(10, getTokenDecimals)).toString())
  };

  const handleClaim = () => {
    console.log(`Claiming ${USER_POSITION.claimableTokens} AJP tokens`);
  };

  const getChainName = useCallback((): string => {
        return SUPPORTED_CHAINS.find((chain) => chain.id === lineaChainId)?.name ?? 'Unknown Chain';
  }, [lineaChainId]);
  
  const getChainLogo = useCallback((): string => {
      return SUPPORTED_CHAINS.find((chain) => chain.id === lineaChainId)?.logoUri ?? '';
  }, [lineaChainId]);
  
  const chainImageSrc = useMemo(() => {
      const src = getChainLogo();
      return src || '/default-chain.png'; 
  }, [getChainLogo]);

  const calendarRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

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
          case 'approval-pending':
            return {
              icon: Shield,
              iconClass: "w-12 h-12 text-crypto-cyan drop-shadow-lg",
              iconBg: "bg-gradient-to-br from-crypto-cyan/30 via-crypto-cyan/20 to-crypto-cyan/10 border-crypto-cyan/40",
              title: "Approving Spending Cap",
              subtitle: `Granting ${selectedPayToken || 'Token'} Permission`,
              description: "Please confirm the transaction in your wallet.",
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
              title: "Token Spending Cap Approved",
              subtitle: `${selectedPayToken || 'Token'} Successfully approved`,
              description: "Perfect! Token approval completed successfully. You can now proceed to buy AJP.",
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
          case 'buy-pending':
            return {
              icon: Coins,
              iconClass: "w-12 h-12 text-crypto-orange drop-shadow-lg",
              iconBg: "bg-gradient-to-br from-crypto-orange/30 via-crypto-orange/20 to-crypto-orange/10 border-crypto-orange/40",
              title: "Creating Your Stream",
              subtitle: "Broadcasting to Blockchain",
              description: "Your purchases is being executed onchain. This process may take a few moments depending on network conditions.",
              showClose: false,
              showRetry: false,
              primaryColor: "crypto-orange",
              bgGradient: "from-crypto-orange/20 via-crypto-orange/10 to-transparent",
              pulseColor: "crypto-orange",
              showAnimation: true
            };
          case 'buy-success':
            return {
              icon: Zap,
              iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
              iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
              title: "Contribution Successfull!",
              subtitle: "Purchase Completed",
              description: "Congratulations! You have successfully contributed to the launch of $AJP",
              showClose: true,
              showRetry: false,
              primaryColor: "emerald-400",
              bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
              pulseColor: "emerald-400",
              showAnimation: false
            };
          case 'buy-error':
            return {
              icon: AlertTriangle,
              iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
              iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
              title: "Contribution Failed",
              subtitle: "Unable to proces purchase",
              description: overlayMessage || 'Failed to initiate contribution. Please verify your inputs and try again.',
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
                          {presaleChain?.blockExplorerUrl && (
                              <Button 
                                  variant="outline" 
                                  className="w-full bg-muted/10 border-border/30 hover:bg-muted/20"
                              >
                                  <Link 
                                      href={`${presaleChain.blockExplorerUrl}/tx/${overlayTxHash}`} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-center gap-2 w-full"
                                  >
                                      <ExternalLink className="w-4 h-4" />
                                          View on {presaleChain?.name} Explorer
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
                      } else if (overlayType === 'buy-error') {
                        buyToken();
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

  const handleAssetApproval = async() =>{
    if(!selectedPayToken) return;
    
    try{

    }catch(error){
      console.log(error);
    }finally{

    }
  }

    useEffect(() => {    
        const controller: AbortController = new AbortController();
      
        async function getTokenInfo(): Promise<void> {
          if(!lineaChainId || !userWalletAddress) { return };
      
          if(!selectedPayToken || selectedPayToken == undefined){return;}
                  
          try{
            const newTokenBalance: string = await erc20ContractInterface.balanceOf(getPaymentTokenAddress);
      
            if (controller.signal.aborted) {return;}
              
            setTokenBalance(newTokenBalance);
      
            const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(userWalletAddress, presaleContract);
      
            if (controller.signal.aborted) {
                return;
            }
                      
            setTokenAllowance(newTokenAllowance);
  
            if(controller.signal.aborted){
                return;
            }
  
            if(selectedPayToken === "ETH"){
              setTokenBalance(userEthBalance?.value.toString() as string);
            }
  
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
  }, [lineaChainId, userWalletAddress, erc20ContractInterface, presaleContract, selectedPayToken]);

  return (
    <div className="space-y-8 mb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon"
          className="bg-muted/20 border-border/50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="flex flex-row items-center gap-2 justify-center">
                    <div className="relative">
                      <Image 
                          src={AJP_Token_Logo}
                          width={36} 
                          height={36} 
                          alt={`AJP logo`} 
                          className="w-9 h-9 rounded-full ring-2 ring-white shadow-sm"
                          onError={(e) => {
                          const target = e.target as HTMLImageElement;
                              target.src = '/default-token.png';
                        }}
                      />
                      {/* Chain indicator */}
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full p-0.5 shadow-sm">
                          <Image 
                            src={chainImageSrc}
                            width={16} 
                            height={16} 
                            alt={getChainName()} 
                            className="w-full h-full rounded-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/default-chain.png';
                            }}
                        />
                        </div>
                    </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                      AJP Token Presale
                    </h1>
                    <p className="text-sm text-muted-foreground font-mono">
                      Multi-Phase Public Sale
                    </p>
                  </div>
                </div>
                
                <Badge 
                  variant="outline"
                  className={`px-3 py-1 font-medium border-2 ${
                    currentPresalePhaseData?.data?.isActive === true
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/20" 
                      // : currentPhase.status === "completed"
                      // ? "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-blue-500/20" 
                      : "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/20"
                  } shadow-lg`}
                >
                  <div className={`w-2 h-2 rounded-full mr-2 ${
                    currentPresalePhaseData?.data?.isActive === true
                      ? "bg-emerald-400 animate-pulse" 
                      // : currentPhase.status === "completed"
                      // ? "bg-blue-400" 
                      : "bg-amber-400"
                  }`} />
                  {currentPresalePhaseData?.data?.isActive == true ? `${currentPresalePhaseData?.data?.name} Live` : `${currentPresalePhaseData?.data?.name} Upcoming`} 
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Raised</p>
                <p className="text-2xl font-bold">${formatNumber(parseFloat(presaleStatsData?.data?.totalUsdRaised.toString() as string))}</p>
                <p className="text-sm text-crypto-cyan">{overallProgress == 100 ? 100 : overallProgress == 0.00 ? 0 : overallProgress.toFixed(1)}% complete</p>
              </div>
              <DollarSign className="w-8 h-8 text-crypto-cyan" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Price</p>
                <p className="text-2xl font-bold">${parseFloat(presaleStatsData?.data?.currentPhaseInfo.price.toString() as string).toString()}</p>
                <p className="text-sm text-crypto-orange">per AJP token</p>
              </div>
              <Target className="w-8 h-8 text-crypto-orange" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Participants</p>
                <p className="text-2xl font-bold">{formatNumber(parseInt(presaleStatsData?.data?.totalContributors.toString() as string))}</p>
                <p className="text-sm text-purple-400">investors joined</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              {
                presaleStatsData?.data?.currentPhaseInfo.isActive == true? (
                  <div>
                    <p className="text-sm text-muted-foreground">Phase Ends In</p>
                    <p className="text-2xl font-bold">{formatTimeRemaining(currentPhase.endTime)}</p>
                    <p className="text-sm text-red-400">limited time</p>
                </div>
                ):
                (
                  <div>
                    <p className="text-sm text-muted-foreground">Phase Starts In</p>
                    <p className="text-2xl font-bold">
                      {/* {formatTimeRemaining(parseInt(presaleStatsData?.data?.currentPhaseInfo.startTime.toString() as string))} */}
                      Upcoming
                    </p>
                    <p className="text-sm text-amber-400">Starting Soon</p>
                  </div>
                )
              }
              <Clock className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="purchase" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-muted/20">
          <TabsTrigger value="purchase">Purchase</TabsTrigger>
          <TabsTrigger value="phases">Phases</TabsTrigger>
          <TabsTrigger value="position">My Position</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="purchase" className="space-y-6">
          {/* Bento Box Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Purchase Interface - Takes 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-crypto-cyan" />
                    Purchase AJP
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Pay Section */}
                  <div className="bg-muted/20 rounded-xl p-4 border-2 border-border">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm text-muted-foreground">You pay</span>
                      <span className="text-xs text-muted-foreground">
                        {/* Balance: {PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].balance} {selectedPayToken} */}
                        Balance: { parseFloat(tokenBalance) > 0 ? (parseFloat(tokenBalance) / Math.pow(10, getTokenDecimals)) : 0}
                      </span>
                    </div>
                    <div className="flex gap-3 items-center bg-background/50 rounded-lg p-3 border border-border/30">
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="flex-1 bg-transparent border-none text-xl font-semibold text-foreground placeholder:text-muted-foreground/80 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={setMaxAmount}
                          className="text-xs border-border/50 text-muted-foreground hover:bg-muted/30"
                        >
                          MAX
                        </Button>
                        {/* Payment Token Dropdown */}
                        <div className="relative">
                          <Button
                            variant="outline"
                            //disabled={isTokenDisabled}
                            onClick={() => setShowTokenDropdown(!showTokenDropdown)}
                            className="flex items-center gap-2 bg-muted/30 border-border/50 px-3 py-2 hover:bg-muted/40"
                          >
                            <Image src={getTokenLogo} width={25} height={25} alt={"logo"} className="rounded-full" />
                            <span className="font-medium">{selectedPayToken}</span>
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                          
                          {showTokenDropdown && (
                            <div className="absolute top-full right-0 mt-2 bg-background border border-border/50 rounded-lg shadow-lg min-w-[140px] z-10">
                              {Object.entries(PAYMENT_TOKENS).map(([symbol, token]) => (
                                <button
                                  key={symbol}
                                  onClick={() => {
                                    setSelectedPayToken(symbol);
                                    setShowTokenDropdown(false);
                                  }}
                                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted/20 first:rounded-t-lg last:rounded-b-lg"
                                >
                                  <Image src={token.logoUri} width={25} height={25} alt={symbol} className="rounded-full" />
                                  <div className="text-left">
                                    <div className="text-sm font-medium">{symbol}</div>
                                    <div className="text-xs text-muted-foreground">{token.name}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      ≈ ${(parseFloat(presaleStatsData?.data?.currentPhaseInfo?.price.toString() as string) * parseFloat(payAmount || "0")).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>

                  {/* Swap Arrow */}
                  <div className="flex justify-center">
                    <div className="bg-muted/20 border border-border/50 rounded-lg p-2">
                      <ArrowDownUp className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

                  {/* Receive Section */}
                  <div className="bg-muted/20 rounded-xl p-4 border-2 border-border">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm text-muted-foreground">You receive</span>
                    </div>
                    <div className="flex gap-3 items-center bg-background/50 rounded-lg p-3 border border-border/30">
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={receiveAmount}
                        readOnly
                        className="flex-1 bg-transparent border-none text-xl font-semibold text-foreground placeholder:text-muted-foreground/80 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <div className="flex items-center gap-2 bg-muted/30 px-3 py-2 rounded-lg border border-border/50">
                        <Image src={AJP_Token_Logo} width={25} height={25} alt={"AJP Logo"} className="rounded-full" />
                        <span className="font-medium text-foreground">AJP</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      ≈ ${(parseFloat(receiveAmount || "0") * tgePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} at TGE
                    </div>
                  </div>

                  {/* Purchase Button */}
                  <Button
                    onClick={activeChainId !== lineaChainId ? openChainModal: handlePurchase}
                    disabled={!payAmount || currentPhase.status !== "active" }
                    className="w-full h-12 bg-gradient-primary hover:opacity-90 text-white px-8"
                  >
                    {!isConnected ? (
                      <>
                        <Wallet className="w-4 h-4 mr-2" />
                        Connect Wallet
                      </>
                    ) : currentPhase.status !== "active" ? (
                      "Starting Soon"
                    ) : !payAmount ? (
                      "Enter Amount"
                    ) : activeChainId !== lineaChainId ? (
                        "Switch to Linea"
                    ):
                    (
                      <>
                        {/* <Zap className="w-4 h-4 mr-2" /> */}
                        Contribute
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Transaction Details - Below main form */}
              {payAmount && receiveAmount && (
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Contribution Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Phase:</span>
                        <span className="text-foreground">{currentPhase.name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Price per AJP:</span>
                        <span className="text-foreground">${currentPhase.price}</span>
                      </div>
                       <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">$AJP Amount:</span>
                        <span className="text-foreground">{formatNumber(parseFloat(receiveAmount), 0)}</span>
                      </div>
                       <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">20% $AJP Bonus:</span>
                        <span className="text-foreground">{formatNumber(parseFloat(bonusAmount), 0)}</span>
                      </div>
                        <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">≈ value at TGE:</span>
                        <span className="text-foreground">≈ ${totalTGEValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <hr className="border-border/50" />
                      <div className="flex justify-between text-lg font-bold">
                        <span className="text-crypto-cyan">Total AJP:</span>
                        <span className="text-crypto-cyan">{totalAmountWithBonus}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar - Takes 1/3 width */}
            <div className="space-y-6">
              {/* Current Phase Info */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="w-4 h-4 text-crypto-cyan" />
                    {currentPresalePhaseData?.data?.name as string}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-crypto-orange">${currentPresalePhaseData?.data?.price.toString()}</div>
                    <div className="text-sm text-muted-foreground">price per AJP</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-foreground">{getOnchainPhaseProgress(currentPresalePhaseData?.data as CurrentPresalePhaseApiResponse).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-muted/20 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-crypto-cyan to-crypto-orange h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(getOnchainPhaseProgress(currentPresalePhaseData?.data as CurrentPresalePhaseApiResponse), 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sold:</span>
                      <span className="font-medium">{formatNumber(parseFloat(currentPresalePhaseData?.data?.totalTokensSold.toString() as string))} AJP</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Remaining:</span>
                      <span className="font-medium">{formatNumber(parseFloat(
                        currentPresalePhaseData?.data?.allocation.toString() as string) - parseFloat(currentPresalePhaseData?.data?.totalTokensSold.toString() as string))} AJP</span>
                    </div>
                    {
                      currentPresalePhaseData?.data?.isActive !== true ? (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Ends in:</span>
                          <span className="font-medium text-red-400">{formatTimeRemaining(parseFloat(currentPresalePhaseData?.data?.endTime.toString() as string))}</span>
                      </div>
                      ) : (
                      <>
                      </>
                    )
                    }
                     
                    {/* {
                      currentPresalePhaseData?.data?.isActive !== true ? (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Starts in:</span>
                        <span className="font-medium text-amber-400">{formatTimeRemaining(currentPresalePhaseData?.data.startTime)}</span>
                      </div>
                      ):
                      (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Ends in:</span>
                          <span className="font-medium text-red-400">{formatTimeRemaining(new Date(currentPresalePhaseData?.data?.endTime).getTime() * 1000)}</span>
                        </div>
                      )
                    } */}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <BarChart3 className="w-4 h-4 text-purple-400" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Raised:</span>
                      <span className="font-medium text-crypto-cyan">${formatNumber(parseFloat(presaleStatsData?.data?.totalUsdRaised.toString() as string))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Participants:</span>
                      <span className="font-medium">{formatNumber(parseFloat(presaleStatsData?.data?.totalContributors.toString() as string))}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Next Phase Price:</span>
                      <span className="font-medium text-amber-400">$0.20</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Chain:</span>
                      <span className="font-medium">Linea</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Phase Timeline */}
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="w-4 h-4 text-amber-400" />
                    Presale Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(PRESALE_PHASES).map(([phaseNum, phase]) => (
                      <div 
                        key={phaseNum}
                        className={`flex items-center gap-3 p-2 rounded-lg ${
                          phase.status === "active" ? "bg-emerald-500/10 border border-emerald-500/30" : ""
                        }`}
                      >
                        <div className={`w-3 h-3 rounded-full ${
                          phase.status === "completed" ? "bg-blue-400" :
                          phase.status === "active" ? "bg-emerald-400 animate-pulse" :
                          "bg-slate-600"
                        }`} />
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">{phase.name}</span>
                            <span className="text-xs text-muted-foreground">${phase.price}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {phase.status === "completed" && "Completed"}
                            {phase.status === "active" && `${formatTimeRemaining(phase.endTime)} left`}
                            {phase.status === "upcoming" && `Starts in ${formatTimeRemaining(phase.startTime)}`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phases" className="space-y-6">
          {/* Phase Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {
            presalePhasesData?.map((phase, index) =>(
              <Card key={phase.phaseId || index} className="bg-gradient-cosmic border-border/50">
                   <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{phase.name}</CardTitle>
                      <Badge 
                      variant="outline"
                      className={`${
                        phase.isActive === true 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" 
                          // : phase.status === "completed"
                          // ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      ${phase.price}
                    </Badge>
                    </div>
                   </CardHeader>
                   <CardContent className="space-y-4">
                    <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                    <div className="text-2xl font-bold text-crypto-cyan mb-1">
                       ${formatNumber(parseFloat(phase.totalUSDRaised.toString()))}
                    </div>
                    <p className="text-sm text-muted-foreground">USD Raised</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="text-foreground">{phase.progress.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-muted/20 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-crypto-cyan to-crypto-orange h-2 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(phase.progress, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatNumber(parseFloat(phase.totalTokensSold.toString()))} sold</span>
                        <span>{formatNumber(parseFloat(phase.allocation.toString()))} total</span>
                      </div>
                    </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Participants</p>
                      <p className="font-semibold">{phase.totalContributors}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className={`font-semibold capitalize ${
                        phase.isActive === true ? "text-emerald-400" :
                        // phase.status === "completed" ? "text-blue-400" :
                        "text-amber-400"
                      }`}>
                        {phase.isActive === true && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                        {phase.isActive == true ? "In Progress" : "Upcoming"}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {phase.isActive === true && `Ends in ${formatTimeRemaining(new Date().getTime() - (parseFloat(phase.startTime) + parseFloat(phase.totalDuration.toString())))}`}
                    {/* {phase.status === "upcoming" && `Starts in ${formatTimeRemaining(phase.startTime)}`} */}
                    {/* {phase.status === "completed" && "Phase completed"} */}
                  </div>
                   </CardContent>
              </Card>
            ))
           }
            {/* {Object.entries(PRESALE_PHASES).map(([phaseNum, phase]) => (
              <Card key={phaseNum} className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{phase.name}</CardTitle>
                    <Badge 
                      variant="outline"
                      className={`${
                        phase.status === "active" 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" 
                          : phase.status === "completed"
                          ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      ${phase.price}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                    <div className="text-2xl font-bold text-crypto-cyan mb-1">
                      ${formatNumber(getPhaseUsdRaised(phase))}
                    </div>
                    <p className="text-sm text-muted-foreground">USD Raised</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-foreground">{getPhaseProgress(phase).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-muted/20 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-crypto-cyan to-crypto-orange h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(getPhaseProgress(phase), 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{formatNumber(phase.sold)} sold</span>
                      <span>{formatNumber(phase.allocation)} total</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Participants</p>
                      <p className="font-semibold">{formatNumber(phase.participants)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className={`font-semibold capitalize ${
                        phase.status === "active" ? "text-emerald-400" :
                        phase.status === "completed" ? "text-blue-400" :
                        "text-amber-400"
                      }`}>
                        {phase.status === "active" && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                        {phase.status}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    {phase.status === "active" && `Ends in ${formatTimeRemaining(phase.endTime)}`}
                    {phase.status === "upcoming" && `Starts in ${formatTimeRemaining(phase.startTime)}`}
                    {phase.status === "completed" && "Phase completed"}
                  </div>
                </CardContent>
              </Card>
            ))} */}
          </div>
        </TabsContent>

        <TabsContent value="position" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Position Overview - Spans 2 columns */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Coins className="w-5 h-5 text-crypto-cyan" />
                      Total Position Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <p className="text-sm text-muted-foreground mb-1">Total AJP Tokens</p>
                        <p className="text-2xl font-bold text-crypto-cyan">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalTokensBought.toString() as string))}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          ≈ ${(USER_POSITION.totalTokensBought * currentPhase.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <p className="text-sm text-muted-foreground mb-1">Total Contributed</p>
                        <p className="text-2xl font-bold text-crypto-orange">${formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdContributed.toString() as string))}</p>
                        <p className="text-xs text-muted-foreground mt-1">Across all phases</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">ETH Contributed:</span>
                        <span className="font-medium">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalEthContributed.toString() as string))} ETH</span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">USDC Contributed:</span>
                        <span className="font-medium">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdcContributed.toString() as string))} USDC</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <p className="text-sm text-muted-foreground mb-1">$AJP Contrubution Bonus</p>
                        <p className="text-2xl font-bold text-crypto-cyan">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalTokenBonuses.toString() as string))}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          ≈ ${(USER_POSITION.totalTokensBought * currentPhase.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                        <p className="text-sm text-muted-foreground mb-1">$AJP Referral Bonus</p>
                        <p className="text-2xl font-bold text-crypto-cyan">
                          {/* {formatNumber(USER_POSITION.totalTokensBought)} */}
                          0
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Across all phases</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-sm">
                      <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">USDT Contributed:</span>
                        <span className="font-medium">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdtContributed.toString() as string))} USDT</span>
                      </div>
                      {/* <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">USDC Contributed:</span>
                        <span className="font-medium">{formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdcContributed.toString() as string))} USDC</span>
                      </div> */}
                    </div>
                  </CardContent>
                </Card>

                {/* Contribution History */}
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-purple-400" />
                      Contribution History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {
                        USER_POSITION.contributions.length > 0 ? (
                          <>
                              <div className="space-y-4">
                            {
                              USER_POSITION.contributions.map((contribution: ContributionProps, index) => (
                          <div key={index} className="p-4 bg-muted/10 rounded-xl border border-border/50">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant="outline" 
                                  className={`${
                                    contribution.status === "completed" 
                                      ? "bg-blue-500/10 text-blue-400 border-blue-500/30" 
                                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                  }`}
                                >
                                  {contribution.phaseName}
                                </Badge>
                                <span className="text-xs text-muted-foreground">{contribution.date}</span>
                              </div>
                              <Badge variant="outline" className="bg-muted/20 border-border/50">
                                ${contribution.price}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Tokens Bought</p>
                                <p className="font-semibold text-crypto-cyan">{formatNumber(contribution.tokens)} AJP</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Amount Paid</p>
                                <p className="font-semibold">{contribution.amount} {contribution.currency}</p>
                              </div>
                            </div>
                          </div>
                        ))
                          }
                            </div>
                          </>
                        ):(
                          <>
                           <div className="text-center">

                             <Hourglass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No contributions yet</h3>
                            <p className="text-muted-foreground">
                              Your contribution history will appear here
                            </p>
                           </div>
                          </>
                        )
                      }
                  </CardContent>
                </Card>
              </div>

              {/* Claims Section - Spans 2 columns */}
              <div className="lg:col-span-2 space-y-6">
                {/* Claimable Tokens */}
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ArrowDownToLine className="w-5 h-5 text-emerald-400" />
                      Claimable Tokens
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center p-6 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                      <div className="text-3xl font-bold text-emerald-400 mb-2">
                        {/* {formatNumber(USER_POSITION.claimableTokens)} */}
                        {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.tgeTotal?.toString() as string))}
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">AJP tokens at TGE</p>
                      <Button
                        onClick={handleClaim}
                        disabled
                        //disabled={USER_POSITION.claimableTokens === 0}
                        className="bg-gradient-primary hover:opacity-90 text-white px-8"
                      >
                        <ArrowDownToLine className="w-4 h-4 mr-2" />
                        Claim
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 text-sm">
                      <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">Claimable at TGE:</span>
                        <span className="font-medium text-emerald-400">
                          {/* {formatNumber(USER_POSITION.claimableTokens)} AJP */}
                          {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.tgeTotal?.toString() as string))} AJP
                        </span>
                      </div>
                      <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                        <span className="text-muted-foreground">Locked/Vesting after TGE:</span>
                        <span className="font-medium text-amber-400">
                          {/* {formatNumber(USER_POSITION.lockedTokens)} AJP */}
                          {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.vestingTotal?.toString() as string))} AJP
                          </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Vesting Schedule */}
                {/* <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-400" />
                      Vesting Schedule
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {USER_POSITION.vestingSchedule.map((vesting, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/10 rounded-lg border border-border/50">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              vesting.status === "claimable" ? "bg-emerald-400" : "bg-slate-600"
                            }`} />
                            <div>
                              <p className="text-sm font-medium">{vesting.date}</p>
                              <p className="text-xs text-muted-foreground">{vesting.percentage}% unlock</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold">{formatNumber(vesting.tokens)} AJP</p>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                vesting.status === "claimable" 
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" 
                                  : "bg-slate-500/10 text-slate-400 border-slate-500/30"
                              }`}
                            >
                              {vesting.status === "claimable" ? "Ready" : "Locked"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-amber-500/5 rounded-lg border border-amber-500/20">
                      <div className="flex items-center gap-2 text-sm">
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                        <span className="text-muted-foreground">
                          Next unlock in {formatTimeRemaining(USER_POSITION.nextClaimDate)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card> */}
              </div>
            </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Token Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Name</p>
                    <p className="font-mono font-bold">Ajira Pay Finance</p>
                  </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Symbol</p>
                    <p className="font-mono font-bold">AJP</p>
                  </div>
                 <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Total Supply</p>
                    <p className="font-mono font-bold">10,000,000 AJP</p>
                  </div>
                <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Decimals</p>
                    <p className="font-mono font-bold">18</p>
                </div>
                  <div className="p-3 bg-muted/10 rounded-lg">
                    <p className="text-muted-foreground">Chain</p>
                    <div className="flex flex-row items-center justify-start gap-2">
                      <Image src={chainImageSrc} alt='chain-logo' width={20} height={20} className="rounded-full" />
                      <p className="font-mono font-bold">Linea</p>
                    </div>
                  </div>
                 
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-cosmic border-border/50">
              <CardHeader>
                <CardTitle>Contract Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">Presale Contract</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS, "presale contract address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">{formatAddress(AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS, {startChars: 8, endChars: 6})}</p>
                  <Button  
                    variant="ghost" 
                    size="sm" 
                    className="mt-2 p-2 h-auto text-crypto-cyan"
                  >
                    <Link 
                      href={`https://lineascan.build/address/${AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS}`}
                      target="_blank"
                      className="flex flex-row items-center justify-start"
                      >
                      <ExternalLink className="w-3 h-3 mr-1" />
                        View Contract
                    </Link>
                  </Button>
                </div>

                <div className="p-3 bg-muted/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground text-sm">$AJP Token Contract</p>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => copyToClipboard(AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS, "AJP token contract address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">{formatAddress(AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS, {startChars: 8, endChars: 6})}</p>
                  <Button  
                    variant="ghost" 
                    size="sm" 
                    className="mt-2 p-2 h-auto text-crypto-orange"
                  >
                    <Link 
                      href={`https://lineascan.build/token/${AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS}`}
                      target="_blank"
                      className="flex flex-row items-center justify-start"
                      >
                      <ExternalLink className="w-3 h-3 mr-1" />
                        View Token Contract
                    </Link>
                    
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}