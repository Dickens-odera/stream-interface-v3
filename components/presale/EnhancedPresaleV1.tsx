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
  X,
  Filter,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Shield,
  Coins,
  Copy,
  ExternalLink,
  CheckCircle,
  Zap,
  AlertCircle
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import Image from "next/image";
import { SUPPORTED_CHAINS } from "@/lib/constants/chains";
import AJP_Token_Logo from "@/assets/images/ajira_pay_finance_logo.jpg"
import { useChainModal } from "@rainbow-me/rainbowkit";
import { useAuth } from "@/hooks/use-auth";
import ETH_Token_Logo from "@/assets/images/ethereum-eth-logo.png"
import USDC_Token_Logo from "@/assets/images/usdc.png"
import USDT_Token_Logo from "@/assets/images/usdt_transparent.png"
import { 
    AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS, 
    AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS,
    AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS
 } from "@/helpers/addresses";
import Link from "next/link";
import {
  formatTokenAmount,
  formatDateTime,
  formatAddress,
} from "@/utils/formatters";
import { 
  getPresaleStats, 
  getUserPresalePosition,
  getPresalePhasesWithData,
  getCurrentPresalePhase,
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
  useWriteContract, 
  useWaitForTransactionReceipt,
  useBalance
} from "wagmi";
import { parseUnits } from "ethers";
import { usePresaleContract } from "@/hooks/presale/usePresaleContract";
import erc20ABI from "@/lib/constants/abis/erc20";
import { useGetContractByChainId } from "@/hooks/useActiveStreamContract";
import { Zero } from "@ethersproject/constants";
import { EnhancedPresaleShimmer } from "@/components/presale/EnhancedPresaleShimmer"
import { useToast } from "@/hooks/use-toast";

type OverlayType = 'approval-pending' | 'approval-success' | 'approval-error' | 'buy-pending' | 'buy-success' | 'buy-error' | null;

interface ContributionProps {
  phase: number;
  phaseName: string;
  tokens: number;
  amount: number;
  currency: string;
  price: number;
  date: string;
  status: "active" | "upcoming" | "completed";
}

interface StreamBalances {
  tokenAllowance: BigNumber;
  tokenBalance: string;
}

const PAYMENT_TOKENS = {
  ETH: {
    symbol: "ETH",
    name: "Ethereum",
    decimals: 18,
    price: 4320.68,
    balance: 2.5432,
    logoUri: ETH_Token_Logo.src,
    active: true,
    isNative: true,
    address: "",
    methodToCall: "buyWithETH"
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
    address: "0x176211869cA2b568f2A7D4EE941E073a821EE1ff",
    methodToCall: "buyWithUSDC"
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
    address: "0xA219439258ca9da29E9Cc4cE5596924745e12B93",
    methodToCall: "buyWithUSDT"
  }
};

const tgePrice = 0.35;
const lineaChainId = 59144;

const LoadingSpinner = ({ message = "Loading..." }: { message?: string }) => (
  <div className="items-center justify-center text-center content-center py-12">
    <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
    <h3 className="text-lg font-semibold text-foreground mb-2">{message}</h3>
    <p className="text-muted-foreground">Please wait while we fetch presale data</p>
    <div className="mt-4 flex justify-center">
      <div className="animate-spin w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full"></div>
    </div>
  </div>
);

const ErrorDisplay = ({ error, onRetry }: { error: string; onRetry: () => void }) => (
  <div className="items-center justify-center text-center content-center py-12">
    <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
    <h3 className="text-lg font-semibold text-foreground mb-2">Error loading presale data</h3>
    <p className="text-muted-foreground mb-4">{error}</p>
    <Button onClick={onRetry} variant="outline">
      <RefreshCw className="w-4 h-4 mr-2" />
      Try Again
    </Button>
  </div>
);

const parseWagmiError = (error: any): string => {
  if (!error) return 'An unexpected error occurred';

  let message = '';
  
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

  const lowerMessage = message.toLowerCase();
  for (const [key, value] of Object.entries(errorMappings)) {
    if (lowerMessage.includes(key.toLowerCase())) {
      return value;
    }
  }

  message = message
    .replace(/0x[a-fA-F0-9]+/g, '[Contract]')
    .replace(/\d+\.\d+e[+-]?\d+/g, '[Amount]')
    .replace(/revert/gi, 'failed')
    .replace(/vm exception/gi, 'transaction error')
    .replace(/out of gas/gi, 'insufficient gas')
    .replace(/\[object Object\]/gi, 'transaction error');

  message = message.charAt(0).toUpperCase() + message.slice(1);
  if (!message.endsWith('.') && !message.endsWith('!') && !message.endsWith('?')) {
    message += '.';
  }

  return message;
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

export default function EnhancedPresaleV1() {
  const [payAmount, setPayAmount] = useState("");
  const [selectedPayToken, setSelectedPayToken] = useState("ETH");
  const [showTokenDropdown, setShowTokenDropdown] = useState(false);
  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');
  const [balances, setBalances] = useState<StreamBalances>({
    tokenAllowance: Zero,
    tokenBalance: "0"
  });

  const { openChainModal } = useChainModal();
  const activeChainId = useChainId();
  const { isConnected, isAuthenticated, address: userWalletAddress } = useAuth();
  const queryClient = useQueryClient();
  const presaleChain = SUPPORTED_CHAINS.find((chain) => chain.alias === "linea");
  const { data: userEthBalance } = useBalance({
    address: userWalletAddress as `0x${string}`,
    chainId: lineaChainId
  });

  const [presaleContract, presaleContractABI] = usePresaleContract();
  const { toast } = useToast();
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const getPaymentTokenAddress = useMemo((): string => {
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].address;
  }, [selectedPayToken]);

  const erc20ContractInterface = useGetContractByChainId(
    false, 
    erc20ABI, 
    lineaChainId, 
    getPaymentTokenAddress
  );

  const getTokenDecimals = useMemo(() => {
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].decimals;
  }, [selectedPayToken]);

  const getTokenLogo = useMemo((): string => {
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].logoUri;
  }, [selectedPayToken]);

  const getChainName = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === lineaChainId)?.name ?? 'Unknown Chain';
  }, []);
  
  const getChainLogo = useCallback((): string => {
    return SUPPORTED_CHAINS.find((chain) => chain.id === lineaChainId)?.logoUri ?? '';
  }, []);

  const handleTokenChange = useCallback((token: string) =>{
    setPayAmount("")
    setSelectedPayToken(token)
  },[])

  const isSelectedPaymentTokenNative = useMemo(() =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].isNative;
  },[selectedPayToken])
  
  const getPresaleMethodByAsset = useMemo(():string =>{
    return PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].methodToCall;
  },[selectedPayToken])

  const chainImageSrc = useMemo(() => {
    const src = getChainLogo();
    return src || '/default-chain.png'; 
  }, [getChainLogo]);

  const fetchPresaleStats = useCallback(async () => {
    if (!userWalletAddress) throw new Error('Wallet not connected');
    return await getPresaleStats();
  }, [userWalletAddress]);

  const fetchPresaleBuyerPosition = useCallback(async () => {
    if (!userWalletAddress) throw new Error('Wallet not connected');
    return await getUserPresalePosition(userWalletAddress);
  }, [userWalletAddress]);

  const fetchPresalePhasesOverall = useCallback(async () => {
    if (!userWalletAddress) throw new Error('Wallet not connected');
    return await getPresalePhasesWithData();
  }, [userWalletAddress]);

  const fetchCurrentActivePhaseData = useCallback(async () => {
    if (!userWalletAddress) throw new Error('Wallet not connected');
    return await getCurrentPresalePhase();
  }, [userWalletAddress]);

  const {
    data: presaleStatsData, 
    isError: presaleStatsIsError, 
    isLoading: presaleStatsIsLoading, 
    error: presaleStatsError,
    refetch: refetchPresaleStats
  } = useQuery({
    queryKey: ['presaleStats', userWalletAddress],
    queryFn: fetchPresaleStats,
    enabled: !!userWalletAddress && isConnected,
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const {
    data: presaleBuyerPositionData, 
    isError: presaleBuyerPositionIsError, 
    isLoading: presaleBuyerPositionIsLoading, 
    error: presaleBuyerPositionError,
    refetch: refetchBuyerPosition
  } = useQuery({
    queryKey: ['presaleBuyerPosition', userWalletAddress],
    queryFn: fetchPresaleBuyerPosition,
    enabled: !!userWalletAddress && isConnected,
    staleTime: 15000, // 15 seconds
    gcTime: 5 * 60 * 1000,
    retry: 2,
  });

  const {
    data: presalePhasesData, 
    isError: presalePhasesIsError, 
    isLoading: presalePhasesIsLoading, 
    error: presalePhasesError,
    refetch: refetchPhases
  } = useQuery({
    queryKey: ['presalePhases', userWalletAddress],
    queryFn: fetchPresalePhasesOverall,
    enabled: !!userWalletAddress && isConnected,
    staleTime: 60000, // 1 minute - phases change less frequently
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });

  const {
    data: currentPresalePhaseData, 
    isError: currentPresaleIsError, 
    isLoading: currentPresaleIsLoading, 
    error: currentPresaleError,
    refetch: refetchCurrentPhase
  } = useQuery({
    queryKey: ['currentPresalePhase', userWalletAddress],
    queryFn: fetchCurrentActivePhaseData,
    enabled: !!userWalletAddress && isConnected,
    staleTime: 30000,
    gcTime: 5 * 60 * 1000,
    retry: 3,
  });

  const fetchTokenBalances = useCallback(async () => {
    if (!lineaChainId || !userWalletAddress || !selectedPayToken || !erc20ContractInterface) {
      return;
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      if (selectedPayToken === "ETH") {
        if (!controller.signal.aborted) {
          setBalances(prev => ({
            ...prev,
            tokenBalance: userEthBalance?.value.toString() ?? "0"
          }));
        }
        return;
      }

      const [newTokenBalance, newTokenAllowance] = await Promise.all([
        erc20ContractInterface.balanceOf(userWalletAddress),
        erc20ContractInterface.allowance(userWalletAddress, presaleContract)
      ]);

      if (!controller.signal.aborted) {
        setBalances({
          tokenBalance: newTokenBalance.toString(),
          tokenAllowance: newTokenAllowance
        });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        console.error("Error while reading token info", error);
      }
    }
  }, [lineaChainId, userWalletAddress, selectedPayToken, erc20ContractInterface, userEthBalance?.value, presaleContract]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchTokenBalances();
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchTokenBalances]);

  const receiveAmount = useMemo(() => {
    if (!payAmount || !currentPresalePhaseData?.data) return "0";
    
    const payTokenPrice = PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].price;
    const usdValue = parseFloat(payAmount) * payTokenPrice;
    const ajpTokens = usdValue / parseFloat(currentPresalePhaseData.data.price.toString());
    return ajpTokens.toFixed(6);
  }, [payAmount, selectedPayToken, currentPresalePhaseData]);

  const bonusAmount = useMemo(() => {
    if (!payAmount || !currentPresalePhaseData?.data) return "0";
    
    const payTokenPrice = PAYMENT_TOKENS[selectedPayToken as keyof typeof PAYMENT_TOKENS].price;
    const usdValue = parseFloat(payAmount) * payTokenPrice;
    const ajpTokens = usdValue / parseFloat(currentPresalePhaseData.data.price.toString());
    const bonusTokens = ajpTokens * 0.2; // 20%
    return bonusTokens.toFixed(6);
  }, [payAmount, selectedPayToken, currentPresalePhaseData]);

  const totalAmountWithBonus = useMemo(() => {
    return formatNumber(parseFloat(receiveAmount) + parseFloat(bonusAmount), 2);
  }, [receiveAmount, bonusAmount]);

  const totalTGEValue = useMemo(() => {
    const amount = parseFloat(receiveAmount) + parseFloat(bonusAmount);
    return amount * tgePrice;
  }, [receiveAmount, bonusAmount]);

  const getOnchainPhaseProgress = useCallback((phase?: CurrentPresalePhaseApiResponse) => {
    if (!phase?.data?.totalTokensSold || !phase?.data?.allocation) return 0;
    
    const sold = parseFloat(phase.data.totalTokensSold.toString());
    const allocation = parseFloat(phase.data.allocation.toString());
    
    if (isNaN(sold) || isNaN(allocation) || allocation === 0) return 0;
    
    return Math.min((sold / allocation) * 100, 100);
  }, []);

  const getClaimableTokensAtTge = useCallback((buyerPosition?: PresaleBuyerPositionApiResponse) => {
    if (!buyerPosition?.data?.totalTokensBought || !buyerPosition?.data?.totalTokenBonuses) {
      return { vestingTotal: Zero, tgeTotal: Zero };
    }

    const totalPosition = buyerPosition.data.totalTokensBought.add(buyerPosition.data.totalTokenBonuses);
    const tgePercent = 25;
    
    const tgeTotal = totalPosition.mul(tgePercent).div(100);
    const vestingTotal = totalPosition.sub(tgeTotal);

    return { vestingTotal, tgeTotal };
  }, []);

  const {
    data: tokenApprovalTxHash, 
    isPending: approveLoading,
    isError: approvalHasError,
    isSuccess: approveIsSuccess,
    error: approvalError,
    writeContractAsync: submitApprovalRequestAsync,
  } = useWriteContract();
  
  const {
    data: approvalWaitData,
    error: approvalWaitError,
    isError: approvalWaitHasError,
    isSuccess: approvalWaitIsDone,
    isPending: approvalWaitIsPending,
    isLoading: approvalWaitIsLoading,
  } = useWaitForTransactionReceipt({
    hash: tokenApprovalTxHash,
  });


  const {
    data: buyTokenTxHash, 
    isPending: buyTokenLoading,
    isError: buyTokenHasError,
    isSuccess: buyTokenIsSuccess,
    error: buyTokenError,
    writeContractAsync: submitBuyTokenRequestAsync,
  } = useWriteContract();
  
  const {
    data: buyTokenWaitData,
    error: buyTokenWaitError,
    isError: buyTokenWaitHasError,
    isSuccess: buyTokenWaitIsDone,
    isPending: buyTokenWaitIsPending,
    isLoading: buyWaitIsLoading
  } = useWaitForTransactionReceipt({
    hash: buyTokenTxHash,
  });

  const formattedBalance = parseFloat(balances.tokenBalance) / Math.pow(10, getTokenDecimals);
  
  const copyToClipboard = useCallback(async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title:"Success",
        description: `${type} copied successfully!`,
        variant: "default"
      })
    } catch (err) {
      toast({
        title:"Error",
        description: `Failedd to copy ${type}!`,
        variant: "destructive"
      })
    }
  }, []);

  const handlePurchase = useCallback(() => {
    if (!isConnected || !payAmount || !currentPresalePhaseData?.data?.isActive) {
      return;
    }
   //TODO -handle purchase
  }, [isConnected, payAmount, currentPresalePhaseData, receiveAmount, selectedPayToken]);

//   const setMaxAmount = useCallback(() => {
//     const balance = parseFloat(balances.tokenBalance) / Math.pow(10, getTokenDecimals);
//     setPayAmount(balance.toString());
//   }, [balances.tokenBalance, getTokenDecimals]);
    const getFormattedBalance = useMemo(() => {
        if (selectedPayToken === "ETH") {
            return userEthBalance?.value 
            ? parseFloat(userEthBalance.value.toString()) / Math.pow(10, 18)
            : 0;
        } else {
            return parseFloat(balances.tokenBalance) / Math.pow(10, getTokenDecimals);
        }
    }, [selectedPayToken, userEthBalance?.value, balances.tokenBalance, getTokenDecimals]);

    const setMaxAmount = useCallback(() => {
        if (selectedPayToken === "ETH") {
            const ethBalance = userEthBalance?.value 
            ? parseFloat(userEthBalance.value.toString()) / Math.pow(10, 18)
            : 0;
            // Leave some ETH for gas fees
            const maxAmount = Math.max(0, ethBalance - 0.001);
            setPayAmount(maxAmount.toString());
        } else {
            const balance = parseFloat(balances.tokenBalance) / Math.pow(10, getTokenDecimals);
            setPayAmount(balance.toString());
        }
    }, [selectedPayToken, userEthBalance?.value, balances.tokenBalance, getTokenDecimals]);

    const hasInsufficientBalance = useMemo(() => {
        const currentBalance = getFormattedBalance;
        return parseFloat(payAmount || "0") > currentBalance;
    }, [payAmount, getFormattedBalance]);

  const handleAssetApproval = async() => {
      if (!payAmount || isNaN(parseFloat(payAmount))) return;
  
    const amountInWei = parseUnits(payAmount, getTokenDecimals);

    try {
      // Show pending overlay
      setOverlayType('approval-pending');
      setOverlayTxHash('');
      setOverlayMessage(''); // Clear previous messages

      submitApprovalRequestAsync({
        address: getPaymentTokenAddress as `0x${string}`,
        abi: erc20ABI,
        functionName: 'approve',
        chainId: lineaChainId,
        args: [presaleContract as `0x${string}`, amountInWei],
      }).then(async(response) => {
        setOverlayTxHash(response);
        
        // Wait for transaction receipt
        const receipt = await response;
        if (receipt) {
          setOverlayType('approval-success');
          
          // Update balances and allowances
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(userWalletAddress);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(userWalletAddress, presaleContract);

          setBalances({
            tokenBalance: newTokenBalance.toString(),
            tokenAllowance: newTokenAllowance
          });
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

  useEffect(() => {
    if (approvalWaitIsDone && overlayType === 'approval-pending') {
      setOverlayType('approval-success');
    }
    if (approvalWaitHasError && overlayType === 'approval-pending') {
      setOverlayMessage(parseWagmiError(approvalWaitError));
      setOverlayType('approval-error');
    }
  }, [approvalWaitIsDone, approvalWaitHasError, approvalWaitError, overlayType]);

  const handleTokenPurchase  = async() =>{
    if (!payAmount || isNaN(parseFloat(payAmount))) return;

    const isNative = selectedPayToken === "ETH";
    const amountInWei = parseUnits(payAmount, isNative ? 18 : getTokenDecimals);

    try{
      setOverlayType('buy-pending');
      setOverlayTxHash('');
      setOverlayMessage('');

      if(isNative){
          const ethAmountInWei = parseUnits(payAmount, 18);

        const txHash = await submitBuyTokenRequestAsync({
          address: presaleContract as `0x${string}`,
          abi: presaleContractABI,
          functionName: "buyWithETH",
          chainId: lineaChainId,
          args: [], 
          value: ethAmountInWei
        }).then(async(response) => {
          setOverlayTxHash(response);

          const receipt = await response
          if (receipt) {
            setOverlayType('buy-success');
            
            const newTokenBalance: string = await erc20ContractInterface.balanceOf(userWalletAddress);
            const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(userWalletAddress, presaleContract);

            setBalances({
              tokenBalance: newTokenBalance.toString(),
              tokenAllowance: newTokenAllowance
            });
          }
        }).catch((error) =>{
          console.log(error)
          const userFriendlyError = parseWagmiError(error);
          setOverlayMessage(userFriendlyError);
          setOverlayType('buy-error');
        })
      }else{
        submitBuyTokenRequestAsync({
          address: presaleContract as `0x${string}`,
          abi: presaleContractABI,
          functionName: getPresaleMethodByAsset,
          chainId: lineaChainId,
          args: [amountInWei]
        }).then(async(response) =>{
          setOverlayTxHash(response);
                  
          const receipt = await response;
          if (receipt) {
            setOverlayType('buy-success');
                  
            const newTokenBalance: string = await erc20ContractInterface.balanceOf(userWalletAddress);
            const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(userWalletAddress, presaleContract);

            setBalances({
              tokenBalance: newTokenBalance.toString(),
              tokenAllowance: newTokenAllowance
            });
      } 
      }).catch((error: any) => {
        const userFriendlyError = parseWagmiError(error);
        setOverlayMessage(userFriendlyError);
        setOverlayType('buy-error');
    });}
    }catch(error){
      console.log(error)
      setOverlayMessage(parseWagmiError(error));
      setOverlayType('buy-error');
    }
  }

  useEffect(() => {
      if (buyTokenWaitIsDone && overlayType === 'buy-pending') {
        setOverlayType('buy-success');
      }
      if (buyTokenWaitHasError && overlayType === 'buy-pending') {
        setOverlayMessage(parseWagmiError(buyTokenWaitError));
        setOverlayType('buy-error');
      }
    }, [buyTokenWaitIsDone, buyTokenWaitHasError, buyTokenWaitError, overlayType]);

  const closeOverlay = useCallback(() => {
    if (!overlayType?.includes('pending')) {
      setOverlayType(null);
      setOverlayMessage('');
      setOverlayTxHash('');
    }
  }, [overlayType]);

  const handleRetry = useCallback(() => {
    refetchPresaleStats();
    refetchBuyerPosition();
    refetchPhases();
    refetchCurrentPhase();
  }, [refetchPresaleStats, refetchBuyerPosition, refetchPhases, refetchCurrentPhase]);

  const hasError = presaleStatsIsError || presaleBuyerPositionIsError || presalePhasesIsError || currentPresaleIsError;
  const isLoading = presaleStatsIsLoading || presaleBuyerPositionIsLoading || presalePhasesIsLoading || currentPresaleIsLoading;
  
  const errorMessage = useMemo(() => {
    if (presaleStatsError) return presaleStatsError.message;
    if (presaleBuyerPositionError) return presaleBuyerPositionError.message;
    if (presalePhasesError) return presalePhasesError.message;
    if (currentPresaleError) return currentPresaleError.message;
    return "Unknown error occurred";
  }, [presaleStatsError, presaleBuyerPositionError, presalePhasesError, currentPresaleError]);

  // if (!isConnected) {
  //   return (
  //     <div className="space-y-8 mb-10">
  //       <Card className="bg-gradient-cosmic border-border/50">
  //         <CardContent className="p-12 text-center">
  //           <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
  //           <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
  //           <p className="text-muted-foreground mb-6">
  //             Please connect your wallet to participate in the AJP token presale
  //           </p>
  //           <Button className="bg-gradient-primary hover:opacity-90 text-white px-8">
  //             <Wallet className="w-4 h-4 mr-2" />
  //             Connect Wallet
  //           </Button>
  //         </CardContent>
  //       </Card>
  //     </div>
  //   );
  // }

  if (hasError) {
    return <ErrorDisplay error={errorMessage} onRetry={handleRetry} />;
  }

  if (isLoading) {
    return <EnhancedPresaleShimmer />;
  }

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
            subtitle: `Granting ${selectedPayToken || 'Token'} Permission`,
            description: "Please confirm the transaction in your wallet. This allows our presale contract to transfer tokens on your behalf when buying AJP",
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
            subtitle: `${selectedPayToken || 'Token'} Ready for purchase`,
            description: "Perfect! Token approval completed successfully. You can now buy $AJP with confidence.",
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
            title: "Purchasing $AJP",
            subtitle: "Broadcasting to Blockchain",
            description: "Your purchase request is being created and deployed to the blockchain. This process may take a few moments depending on network conditions.",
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
            title: "Contribtion Successfull!",
            subtitle: "You've bought $AJP",
            description: "Congratulations! You have successfully contributed to bringing $AJP to market Share this with friends and also check our announcements on TGE. Remember to check uour bonus",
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
            title: "Purchase Failed",
            subtitle: "Unable to Process $AJP purchase",
            description: overlayMessage || 'Purchase request failed. Please verify your inputs and try again.',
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

    const { icon: Icon, iconClass, iconBg, title, subtitle, description, showClose, showRetry, showAnimation } = config;

    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 p-4">
        <div  ref={overlayRef} className="relative text-center space-y-8 p-8 rounded-3xl bg-card/90 backdrop-blur-xl border border-border/30 shadow-2xl max-w-md w-full mx-4 overflow-hidden">
          {showClose && (
            <button
              onClick={closeOverlay}
              className="p-3 rounded-xl hover:bg-muted/20 transition-all duration-300 border border-border/20 backdrop-blur-sm absolute top-4 right-4 z-10 group"
              type="button"
            >
              <X className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
          )}

          <div className="flex justify-center">
            <div className={`relative p-6 rounded-2xl ${iconBg} border-2 backdrop-blur-sm`}>
              {showAnimation && (
                <Loader2 className="absolute inset-2 w-10 h-10 text-white/20 animate-spin" />
              )}
              <Icon className={iconClass} />
            </div>
          </div>

          <div className="space-y-4">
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

          {overlayTxHash && (
            <div className="relative z-10">
              <div className="p-6 bg-gradient-to-br from-muted/20 via-muted/10 to-transparent rounded-2xl border border-border/20 backdrop-blur-sm">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-3 h-3 rounded-full animate-pulse bg-emerald-400" />
                  <p className="text-sm text-muted-foreground font-medium">Transaction Hash</p>
                </div>
                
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

          {(showClose || showRetry) && (
            <div className="flex gap-4 pt-2 relative z-10">
              {showRetry && (
                <Button
                  onClick={() => {
                    closeOverlay();
                    if (overlayType === 'approval-error') {
                      handleAssetApproval();
                    } else if (overlayType === 'buy-error') {
                      handleTokenPurchase();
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
        </div>
      </div>
    );
  };

  if(activeChainId !== lineaChainId){
    return (
      <div 
          //className="flex items-center justify-center min-h-[500px] relative overflow-hidden"
          className="flex items-center justify-center relative overflow-hidden"
  
        >
        {/* Animated background gradient - optimized for dark theme */}
        <div 
          //className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] via-accent/[0.01] to-crypto-cyan/[0.02]" 
          className="absolute inset-0" 
  
        />
        
        {/* Floating orbs with crypto theme colors */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-crypto-cyan/10 rounded-full blur-xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-24 h-24 bg-crypto-orange/10 rounded-full blur-xl animate-pulse delay-1000" />
        
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.02]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: '20px 20px'
        }} />
        
        <div className="relative z-10 text-center max-w-md mx-auto px-6">
          {/* Icon container with premium styling matching your theme */}
          <div className="relative mb-8">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-crypto-cyan/30 via-crypto-orange/20 to-primary/30 rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/25 mb-2 backdrop-blur-sm border border-border/30">
              <Wallet className="w-10 h-10 text-foreground drop-shadow-lg" />
            </div>
            {/* Enhanced glow ring with theme colors */}
            <div className="absolute inset-0 w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-crypto-cyan/20 via-crypto-orange/15 to-primary/20 blur-md -z-10" />
            {/* Pulsing ring effect */}
            <div className="absolute inset-0 w-20 h-20 mx-auto rounded-2xl border-2 border-primary/30 animate-ping opacity-30" />
          </div>
          
          {/* Typography hierarchy matching your component style */}
          <div className="space-y-6 mb-8">
            <div className="space-y-3">
              <h3 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Network Switch Required
              </h3>
              <p className="text-lg text-foreground/90 font-medium">
                Unlock $AJP Presale
              </p>
            </div>
            
            <div className="space-y-4">
              <p className="text-muted-foreground text-base leading-relaxed px-2">
                $AJP Presale is exclusively available on Linea mainnet network
              </p>
              
              {/* Network badge with enhanced styling */}
              <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-primary/20 via-crypto-cyan/10 to-primary/20 rounded-xl border border-primary/30 backdrop-blur-sm">
                <div className="w-3 h-3 bg-crypto-cyan rounded-full animate-pulse shadow-glow" />
                <span className="text-foreground font-semibold text-sm tracking-wide">LINEA MAINNET</span>
              </div>
            </div>
          </div>
          
          {/* Premium CTA button matching your component style */}
          <Button 
            className="relative group bg-gradient-primary hover:opacity-90 text-white px-10 py-4 rounded-xl font-semibold text-base shadow-2xl shadow-primary/30 transition-all duration-300 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] border border-primary/20"
            onClick={openChainModal}
          >
            <span className="relative z-10 flex items-center gap-3">
              Switch to Linea
              <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
            {/* Enhanced button shine effect */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          </Button>
          
          {/* Enhanced help text with better spacing */}
          <div className="mt-8 p-4 bg-muted/20 rounded-lg border border-border/30 backdrop-blur-sm">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Switching networks is secure and takes just a few seconds through your connected wallet.
            </p>
          </div>
          
          {/* Floating progress dots */}
          <div className="flex justify-center items-center space-x-2 mt-6">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-primary/60 rounded-full animate-pulse delay-200"></div>
            <div className="w-2 h-2 bg-primary/30 rounded-full animate-pulse delay-400"></div>
          </div>
        </div>
        
        {/* Floating particles for ambient effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 rounded-full opacity-40 bg-primary"
              style={{
                left: `${20 + (i * 10)}%`,
                top: `${30 + (i % 3) * 20}%`,
                animation: `float ${3 + (i % 2)}s ease-in-out infinite`,
                animationDelay: `${i * 0.2}s`
              }}
            />
          ))}
        </div>
        
        {/* Custom animations */}
        <style jsx>{`
          @keyframes float {
            0%, 100% { 
              transform: translateY(0px) translateX(0px) rotate(0deg); 
              opacity: 0.4; 
            }
            50% { 
              transform: translateY(-12px) translateX(2px) rotate(180deg); 
              opacity: 0.8; 
            }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="space-y-8 mb-10">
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
                      alt="AJP logo" 
                      className="w-9 h-9 rounded-full ring-2 ring-white shadow-sm"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/default-token.png';
                      }}
                    />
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
                      AJP Presale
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
                      : "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/20"
                  } shadow-lg`}
                >
                  <div className={`w-2 h-2 rounded-full mr-2 ${
                    currentPresalePhaseData?.data?.isActive === true
                      ? "bg-emerald-400 animate-pulse" 
                      : "bg-amber-400"
                  }`} />
                  {currentPresalePhaseData?.data?.isActive === true 
                    ? `${currentPresalePhaseData?.data?.name} Live` 
                    : `${currentPresalePhaseData?.data?.name} Upcoming`} 
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Raised</p>
                <p className="text-2xl font-bold">
                  ${formatNumber(parseFloat(presaleStatsData?.data?.totalUsdRaised.toString() || "0"))}
                </p>
                <p className="text-sm text-crypto-cyan">
                  {getOnchainPhaseProgress(currentPresalePhaseData?.data as CurrentPresalePhaseApiResponse).toFixed(1)}% complete
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-crypto-cyan" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Price</p>
                <p className="text-2xl font-bold">
                  ${parseFloat(currentPresalePhaseData?.data?.price.toString() || "0").toFixed(2)}
                </p>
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
                <p className="text-2xl font-bold">
                  {formatNumber(parseInt(presaleStatsData?.data?.totalContributors.toString() || "0"))}
                </p>
                <p className="text-sm text-purple-400">investors joined</p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-cosmic border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {currentPresalePhaseData?.data?.isActive === true ? "Phase Ends In" : "Phase Starts In"}
                </p>
                <p className="text-2xl font-bold">
                  {currentPresalePhaseData?.data?.isActive === true 
                    //? formatTimeRemaining(Date.now() + 24 * 60 * 60 * 1000) // Placeholder
                   ? formatTimeRemaining(parseInt(currentPresalePhaseData?.data?.endTime.toString() as string) * 1000)
                    //? "In progress"
                    : "Upcoming"
                  }
                </p>
                <p className="text-sm text-red-400">
                  {currentPresalePhaseData?.data?.isActive === true ? "limited time" : "Starting Soon"}
                </p>
              </div>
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-crypto-cyan" />
                    Purchase AJP
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-muted/20 rounded-xl p-4 border-2 border-border">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm text-muted-foreground">You pay</span>
                      <span className="text-xs text-muted-foreground">
                        Balance: {parseFloat(balances.tokenBalance) > 0 
                          ? (parseFloat(balances.tokenBalance) / Math.pow(10, getTokenDecimals)).toFixed(4)
                          : 0
                        } {selectedPayToken}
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
                        <div className="relative">
                          <Button
                            variant="outline"
                            onClick={() => setShowTokenDropdown(!showTokenDropdown)}
                            className="flex items-center gap-2 bg-muted/30 border-border/50 px-3 py-2 hover:bg-muted/40"
                          >
                            <Image src={getTokenLogo} width={25} height={25} alt="logo" className="rounded-full" />
                            <span className="font-medium">{selectedPayToken}</span>
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                          
                          {showTokenDropdown && (
                            <div className="absolute top-full right-0 mt-2 bg-background border border-border/50 rounded-lg shadow-lg min-w-[140px] z-10">
                              {Object.entries(PAYMENT_TOKENS).filter(([symbol, token]) => token.active == true).map(([symbol, token]) => (
                                <button
                                  key={symbol}
                                  onClick={() => {
                                    handleTokenChange(symbol);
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
                      {/* ≈ ${(parseFloat(currentPresalePhaseData?.data?.price.toString() || "0") * parseFloat(payAmount || "0")).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} */}
                      {/* {balances.tokenBalance} */}
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <div className="bg-muted/20 border border-border/50 rounded-lg p-2">
                      <ArrowDownUp className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>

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
                        <Image src={AJP_Token_Logo} width={25} height={25} alt="AJP Logo" className="rounded-full" />
                        <span className="font-medium text-foreground">AJP</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      ≈ ${(parseFloat(receiveAmount || "0") * tgePrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} at TGE
                    </div>
                  </div>
                
                {
                    isSelectedPaymentTokenNative == false && parseFloat(balances.tokenAllowance.toString()) < parseFloat(payAmount) ? (
                    <Button
                        onClick={activeChainId !== lineaChainId ? openChainModal : handleAssetApproval}
                        //disabled={!payAmount || !currentPresalePhaseData?.data?.isActive}
                        disabled={!payAmount || approveLoading || approvalWaitIsLoading || parseFloat(payAmount) > parseFloat(balances.tokenBalance) || !currentPresalePhaseData?.data?.isActive}
                        className="w-full h-12 bg-gradient-primary hover:opacity-90 text-white px-8"
                    >
                        {!isConnected ? (
                        <>
                            <Wallet className="w-4 h-4 mr-2" />
                            Connect Wallet
                        </>
                        ) : 
                        // !currentPresalePhaseData?.data?.isActive ? (
                        // "Starting Soon"
                        // ) 
                        // : parseFloat(payAmount) > formattedBalance
                        !payAmount ? (
                        "Enter Amount"
                        ) : activeChainId !== lineaChainId ? (
                        "Switch to Linea"
                        ) : 
                        approvalWaitIsLoading ? "Processing..." 
                        : 
                        (
                        `Approve ${selectedPayToken}`
                        )}
                  </Button>
                    ):
                    (
                        <Button
                            onClick={activeChainId !== lineaChainId ? openChainModal : handleTokenPurchase}
                            //disabled={!payAmount || !currentPresalePhaseData?.data?.isActive}
                            disabled={!payAmount ||  buyTokenLoading || buyWaitIsLoading || parseFloat(payAmount) > formattedBalance || !currentPresalePhaseData?.data?.isActive}
                            className="w-full h-12 bg-gradient-primary hover:opacity-90 text-white px-8"
                        >
                            {!isConnected ? (
                            <>
                                <Wallet className="w-4 h-4 mr-2" />
                                Connect Wallet
                            </>
                            ) : 
                            !currentPresalePhaseData?.data?.isActive ? (
                                "Starting Soon"
                            ) 
                            : 
                            !payAmount ? (
                                "Enter Amount"
                            ) : activeChainId !== lineaChainId ? (
                            "Switch to Linea"
                            ) 
                            : 
                            parseFloat(payAmount) > formattedBalance ? (
                                `Insufficient ${selectedPayToken} balance`
                            ):
                            buyWaitIsLoading ? (
                                "Processing..."
                            ):
                            (
                                "Contribute"
                            )}
                        </Button>
                    )
                }

                </CardContent>
              </Card>

              {payAmount && receiveAmount && (
                <Card className="bg-gradient-cosmic border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Contribution Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Phase:</span>
                        <span className="text-foreground">{currentPresalePhaseData?.data?.name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Price per AJP:</span>
                        <span className="text-foreground">${parseFloat(currentPresalePhaseData?.data?.price.toString() || "0").toFixed(2)}</span>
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

            <div className="space-y-6">
              <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Activity className="w-4 h-4 text-crypto-cyan" />
                    {currentPresalePhaseData?.data?.name || "Loading..."}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-crypto-orange">
                      ${parseFloat(currentPresalePhaseData?.data?.price.toString() || "0").toFixed(2)}
                    </div>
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
                      <span className="font-medium">
                        {formatNumber(parseFloat(currentPresalePhaseData?.data?.totalTokensSold.toString() || "0"))} AJP
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Remaining:</span>
                      <span className="font-medium">
                        {formatNumber(
                          parseFloat(currentPresalePhaseData?.data?.allocation.toString() || "0") - 
                          parseFloat(currentPresalePhaseData?.data?.totalTokensSold.toString() || "0")
                        )} AJP
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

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
                      <span className="font-medium text-crypto-cyan">
                        ${formatNumber(parseFloat(presaleStatsData?.data?.totalUsdRaised.toString() || "0"))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Participants:</span>
                      <span className="font-medium">
                        {formatNumber(parseFloat(presaleStatsData?.data?.totalContributors.toString() || "0"))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Minimum Contribution:</span>
                      <span className="font-medium">$50 USD</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Maximum Contribution:</span>
                      <span className="font-medium">$20K USD</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Chain:</span>
                      <span className="font-medium">Linea</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="phases" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {presalePhasesData?.map((phase, index) => (
              <Card key={phase.phaseId || index} className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{phase.name}</CardTitle>
                    <Badge 
                      variant="outline"
                      className={`${
                        phase.isActive === true 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" 
                          : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      ${parseFloat(phase.price.toString()).toFixed(2)}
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
                        phase.isActive === true ? "text-emerald-400" : "text-amber-400"
                      }`}>
                        {phase.isActive === true && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                        {phase.isActive === true ? "In Progress" : "Upcoming"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) || []}
          </div>
        </TabsContent>

        <TabsContent value="position" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                      <p className="text-2xl font-bold text-crypto-cyan">
                        {formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalTokensBought.toString() || "0"))}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">Total Contributed</p>
                      <p className="text-2xl font-bold text-crypto-orange">
                        ${formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdContributed.toString() || "0"))}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                      <span className="text-muted-foreground">ETH Contributed:</span>
                      <span className="font-medium">
                        {formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalEthContributed.toString() || "0"))} ETH
                      </span>
                    </div>
                    <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                      <span className="text-muted-foreground">USDC Contributed:</span>
                      <span className="font-medium">
                        {formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdcContributed.toString() || "0"))} USDC
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">Contribution Bonus</p>
                      <p className="text-2xl font-bold text-crypto-cyan">
                        {formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalTokenBonuses.toString() || "0"))}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-muted/10 rounded-xl border border-border/50">
                      <p className="text-sm text-muted-foreground mb-1">Referral Bonus</p>
                      <p className="text-2xl font-bold text-crypto-cyan">0</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                      <span className="text-muted-foreground">USDT Contributed:</span>
                      <span className="font-medium">
                        {formatNumber(parseFloat(presaleBuyerPositionData?.data?.totalUsdtContributed.toString() || "0"))} USDT
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* <Card className="bg-gradient-cosmic border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-purple-400" />
                    Contribution History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Hourglass className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No contributions yet</h3>
                    <p className="text-muted-foreground">
                      Your contribution history will appear here
                    </p>
                  </div>
                </CardContent>
              </Card> */}
            </div>

            <div className="lg:col-span-2 space-y-6">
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
                      {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.tgeTotal?.toString() || "0"))}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">AJP tokens at TGE</p>
                    <Button
                      disabled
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
                        {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.tgeTotal?.toString() || "0"))} AJP
                      </span>
                    </div>
                    <div className="flex justify-between p-3 bg-muted/5 rounded-lg">
                      <span className="text-muted-foreground">Locked/Vesting after TGE:</span>
                      <span className="font-medium text-amber-400">
                        {formatNumber(parseFloat(getClaimableTokensAtTge(presaleBuyerPositionData?.data as PresaleBuyerPositionApiResponse)?.vestingTotal?.toString() || "0"))} AJP
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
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
                      <Image src={chainImageSrc} alt="chain-logo" width={20} height={20} className="rounded-full" />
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
                      onClick={() => copyToClipboard(AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS, "presale contract address")}
                      className="p-1 h-auto"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-mono text-sm break-all">
                    {formatAddress(AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS, {startChars: 8, endChars: 6})}
                  </p>
                  <Button  
                    variant="ghost" 
                    size="sm" 
                    className="mt-2 p-2 h-auto text-crypto-cyan"
                  >
                    <Link 
                      href={`https://lineascan.build/address/${AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS}`}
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
                  <p className="font-mono text-sm break-all">
                    {formatAddress(AJIRA_PAY_LINEA_TOKEN_CONTRACT_ADDRESS, {startChars: 8, endChars: 6})}
                  </p>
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

      <StatusOverlay />
    </div>
  );
}