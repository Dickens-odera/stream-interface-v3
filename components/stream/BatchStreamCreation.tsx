'use client';

import React, { useCallback, useMemo, useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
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
  X,
  Users,
  Download,
  Upload,
  Trash2,
  Wallet
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Clock, Minus } from 'lucide-react';
import { ChainProps, SUPPORTED_CHAINS } from "@/lib/constants/chains"
import { getTokens, TokenItem } from "@/helpers/tokens";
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
import { BigNumber } from "@ethersproject/bignumber";
import { Zero, MaxUint256 } from "@ethersproject/constants";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import erc20ABI from "@/lib/constants/abis/erc20";
import { bigNumberToHumanFormat, bigNumberToRoundedHumanFormat } from "@/lib/utils";
import { parseUnits } from "ethers";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { 
  useActiveStreamContract, 
  useActiveBatchStreamContractByChainId, 
  useContract, 
  useGetContractByChainId 
} from "@/hooks/useActiveStreamContract";
import { useChainModal } from "@rainbow-me/rainbowkit";
import { toast as sonnerToast } from "sonner";
import { BatchRecipient } from "@/helpers/stream"
import { useRecipientENS } from "@/hooks/stream/useRecipientENS"
import { isAddress } from "ethers";
import { useDebounced } from "@/hooks/stream/useDebounced"
import { handleStreamCompletion } from "@/app/actions/streams";
import { normalize } from 'viem/ens'
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth";

interface CustomDateInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id: string;
  recipientId?: string;
  type: 'start' | 'end';
}

type CalendarType = 'start' | 'end' | null;
type ActiveRecipientId = string | null;
type OverlayType = 'approval-pending' | 'approval-success' | 'approval-error' | 'batch-pending' | 'batch-success' | 'batch-error' | null;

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

export default function BatchStreamCreation() {
  const activeChainId = useChainId()
  const {address: currentUserAddress} = useAccount()
  const { session } = useAuth()
  
  const lineaMainnetChainId = 59144;

  const [selectedChainId, setSelectedChainId] = useState<number>(activeChainId)
  const initialChain = SUPPORTED_CHAINS.find((chain) => chain.id == selectedChainId);

  const [selectedChain, setSelectedChain] = useState<ChainProps>(initialChain as ChainProps)
  const [tokens, setTokens] = useState<TokenItem[]>(getTokens(selectedChainId))

  const [token, setSelectedToken] = useState<TokenItem|undefined>(tokens[0])
  const [selectedTokenAddress, setSelectedTokenAddress] = useState<string>("")
  const [isTokenSelected, setIsTokenSelected] = useState<boolean>(false);
  
  const [activeBatchStreamContract, activeBatchStreamContractAbi] = useActiveBatchStreamContractByChainId(selectedChainId)
  const batchStreamContract = activeBatchStreamContract;
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCalendar, setShowCalendar] = useState<CalendarType>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('12:00');
  const [activeRecipientId, setActiveRecipientId] = useState<ActiveRecipientId>(null);
  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');
  const [currentBatchProgress, setCurrentBatchProgress] = useState<{current: number, total: number}>({current: 0, total: 0});
  
  const [tokenBalance, setTokenBalance] = useState<string>("0");
  const [tokenAllowance, setTokenAllowance] = useState<BigNumber>(Zero);

  const erc20ContractInterface: Contract = useGetContractByChainId(false, erc20ABI, selectedChainId, token?.value)
  const DEFAULT_ERC20_DECIMALS = 18;

  const { toast } = useToast();
  const {openChainModal, chainModalOpen} = useChainModal()
  
  const [recipients, setRecipients] = useState<BatchRecipient[]>([
    {
      id: "1",
      address: "",
      amount: "",
      description: "",
      startDate: "",
      endDate: ""
    }
  ]);

  const ensNotificationsRef = useRef<Set<string>>(new Set());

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

  const handleChainSelection = useCallback((value:string) =>{
      if(!value) return;
  
      setIsTokenSelected(false)
  
      const chain = parseInt(value)
      setSelectedChainId(chain)
  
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

  const humanTokenBalance = useCallback((): string => {
      return token ? bigNumberToHumanFormat(tokenBalance, token?.decimals) : "";
  }, [token, tokenBalance]);

  const calendarRef = useRef<HTMLDivElement>(null);
  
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
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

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

  const handleDateSelect = (date: Date): void => {
    const formattedDateTime: string = formatDateTimeLocal(date, selectedTime);
    
    if (!activeRecipientId) {
      setShowCalendar(null);
      return;
    }
    
    setRecipients(prev => prev.map(recipient => {
      if (recipient.id === activeRecipientId) {
        if (showCalendar === 'start') {
          return { ...recipient, startDate: formattedDateTime };
        } else if (showCalendar === 'end') {
          return { ...recipient, endDate: formattedDateTime };
        }
      }
      return recipient;
    }));
    
    setShowCalendar(null);
    setActiveRecipientId(null);
  };

  const navigateMonth = (direction: number): void => {
    setCurrentMonth(prev => {
      const newDate: Date = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const isToday = (date: Date | null): boolean => {
    const today: Date = new Date();
    return date !== null && 
          date.getDate() === today.getDate() && 
          date.getMonth() === today.getMonth() && 
          date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date: Date | null): boolean => {
    if (!date || !activeRecipientId) return false;
    
    const activeRecipient = recipients.find(r => r.id === activeRecipientId);
    if (!activeRecipient) return false;
    
    const selectedDate: Date | null = showCalendar === 'start' ? 
      (activeRecipient.startDate ? new Date(activeRecipient.startDate) : null) : 
      (activeRecipient.endDate ? new Date(activeRecipient.endDate) : null);
    
    return selectedDate !== null && 
          date.getDate() === selectedDate.getDate() && 
          date.getMonth() === selectedDate.getMonth() && 
          date.getFullYear() === selectedDate.getFullYear();
  };

  const isPastDate = (date: Date | null): boolean => {
    if (!date) return false;
    const today: Date = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate: Date = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate < today;
  };

  const addRecipient = useCallback(() => {
    const newRecipient: BatchRecipient = {
      id: Date.now().toString(),
      address: "",
      amount: "",
      description: "",
      startDate: "",
      endDate: ""
    };
    setRecipients(prev => [...prev, newRecipient]);
  }, []);

  const removeRecipient = useCallback((id: string) => {
    if (recipients.length > 1) {
      setRecipients(prev => prev.filter(r => r.id !== id));
      ensNotificationsRef.current.delete(`success-${id}`);
      ensNotificationsRef.current.delete(`error-${id}`);
    }
  }, [recipients.length]);

  const updateRecipient = useCallback((id: string, field: keyof BatchRecipient, value: string) => {
    setRecipients(prev => prev.map(recipient => {
      if (recipient.id === id) {
        return { ...recipient, [field]: value };
      }
      return recipient;
    }));
  }, []);

  const duplicateRecipient = useCallback((recipient: BatchRecipient) => {
    const duplicated: BatchRecipient = {
      ...recipient,
      id: Date.now().toString(),
      address: "",
    };
    setRecipients(prev => [...prev, duplicated]);
  }, []);

  const exportToCSV = () => {
    const headers = ['Address', 'Amount', 'Description', 'Start Date', 'End Date'];
    const csvData = recipients.map(r => [
      r.address || '',
      r.amount || '',
      r.description || '',
      r.startDate || '',
      r.endDate || ''
    ]);
    
    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'batch-stream-recipients.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').slice(1); // Skip header
      
      const importedRecipients: BatchRecipient[] = lines
        .filter(line => line.trim())
        .map((line, index) => {
          const [address, amount, description, startDate, endDate] = line.split(',').map(cell => 
            cell.replace(/^"/, '').replace(/"$/, '').trim()
          );
          
          return {
            id: `imported-${Date.now()}-${index}`,
            address: address || '',
            amount: amount || '',
            description: description || '',
            startDate: startDate || '',
            endDate: endDate || '',
          };
        });

      if (importedRecipients.length > 0) {
        setRecipients(importedRecipients);
      }
    };
    
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const validateBatchForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!token) {
      newErrors.token = "Please select a token";
    }

    recipients.forEach((recipient, index) => {
      if (!recipient.address) {
        newErrors[`recipient-${index}-address`] = "Address required";
      } 
      if(recipient.address.toLowerCase() == session?.address?.toLowerCase()){
        newErrors[`recipient-${index}-address`] = "Sender and recipient addresses must be different";
      }
      if (!recipient.amount || parseFloat(recipient.amount) <= 0) {
        newErrors[`recipient-${index}-amount`] = "Valid amount required";
      }

      if (!recipient.startDate) {
        newErrors[`recipient-${index}-startDate`] = "Start date required";
      }

      if (!recipient.endDate) {
        newErrors[`recipient-${index}-endDate`] = "End date required";
      }

      if (recipient.startDate && recipient.endDate && new Date(recipient.startDate) >= new Date(recipient.endDate)) {
        newErrors[`recipient-${index}-endDate`] = "End date must be after start date";
      }

      if (recipient.startDate && new Date(recipient.startDate) <= new Date()) {
        newErrors[`recipient-${index}-startDate`] = "Start date must be in the future";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const totalAmount = useMemo(() => {
    return recipients.reduce((sum, recipient) => {
      const amount = parseFloat(recipient.amount) || 0;
      return sum + amount;
    }, 0);
  }, [recipients]);

  const totalAmountBigNumber = useMemo(() => {
    if (!token) return Zero;
    
    try {
      return parseUnits(totalAmount.toString(), token.decimals);
    } catch {
      return Zero;
    }
  }, [totalAmount, token]);

  const validRecipientsCount = useMemo(() => {
    return recipients.filter(r => 
      r.address && 
      r.amount && 
      parseFloat(r.amount) > 0 && 
      r.startDate && 
      r.endDate &&
      new Date(r.startDate) < new Date(r.endDate) &&
      new Date(r.startDate) > new Date()
    ).length;
  }, [recipients]);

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

  const { 
    data: batchStreamTxHash,
    error: batchStreamTxError,
    isPending: batchStreamTxPending, 
    isError: batchStreamHasError,
    isSuccess: batchStreamCreated,
    writeContractAsync: submitBatchStreamTxAsync
  } = useWriteContract()

  const {
    data: batchStreamWaitData,
    error: batchStreamWaitError,
    isError: batchStreamWaitHasError,
    isSuccess: batchStreamWaitItDone,
    isPending: batchStreamWaitIsPending,
    isLoading: batchStreamWaitIsLoading,
    status: batchStreamWaitStatus,
    failureReason: batchStreamWaitFailureReason
  } = useWaitForTransactionReceipt({
      hash: batchStreamTxHash,
  });

  const handleAssetApproval = () => {
    try {
      setOverlayType('approval-pending');
      setOverlayTxHash('');
      setOverlayMessage('');

      const approvalAmount = totalAmountBigNumber;

      submitApprovalRequestAsync({
        address: token?.value as `0x${string}`,
        abi: erc20ABI,
        functionName: 'approve',
        chainId: selectedChainId,
        args: [batchStreamContract as `0x${string}`, approvalAmount.toString()],
      }).then(async(response) => {
        setOverlayTxHash(response);
        
        const receipt = await response;
        if (receipt) {
          setOverlayType('approval-success');
          
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);
          setTokenBalance(newTokenBalance);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, batchStreamContract);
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

  useEffect(() => {
    if (approvalWaitItDone && overlayType === 'approval-pending') {
      setOverlayType('approval-success');
    }
    if (approvalWaiHasError && overlayType === 'approval-pending') {
      setOverlayMessage(parseWagmiError(approvalWaitError));
      setOverlayType('approval-error');
    }
  }, [approvalWaitItDone, approvalWaiHasError, approvalWaitError, overlayType]);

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

  const createBatchStreams = () => {
    if (!validateBatchForm()) {
      toast({
        title: "Error",
        description: "Please check that all fields are filled correctly",
        variant: "destructive"
      });
      return;
    }

    try {
      setOverlayType('batch-pending');
      setOverlayTxHash('');
      setOverlayMessage('');
      setCurrentBatchProgress({current: 0, total: validRecipientsCount});

      const validRecipients = recipients.filter(r => 
        r.address && 
        r.amount && 
        parseFloat(r.amount) > 0 && 
        r.startDate && 
        r.endDate &&
        new Date(r.startDate) < new Date(r.endDate) &&
        new Date(r.startDate) > new Date()
      );

      const addresses = validRecipients.map(r => r.address as `0x${string}`);
      const deposits = validRecipients.map(r => {
        const streamAmountBn = parseUnits(r.amount, token?.decimals || 18);
        const startTime = BigNumber.from(Math.floor(new Date(r.startDate).getTime() / 1000));
        const stopTime = BigNumber.from(Math.floor(new Date(r.endDate).getTime() / 1000));
        const totalSeconds = stopTime.sub(startTime);
        
        return calculateSafeStreamDeposit(BigNumber.from(streamAmountBn.toString()), totalSeconds).toString();
      });
      const startTimes = validRecipients.map(r => Math.floor(new Date(r.startDate).getTime() / 1000).toString());
      const stopTimes = validRecipients.map(r => Math.floor(new Date(r.endDate).getTime() / 1000).toString());
      
      submitBatchStreamTxAsync({
        address: batchStreamContract as `0x${string}`,
        abi: activeBatchStreamContractAbi,
        functionName: "createBatchStream",
        chainId: selectedChainId,
        args: [
          addresses,
          deposits,
          startTimes,
          stopTimes,
          token?.value as `0x${string}`
        ],
      }).then(async(response: any) => {
        setOverlayTxHash(response);
        
        const receipt = await response;
        if (receipt) {
          setOverlayType('batch-success');

           setRecipients([{
            id: "1",
            address: "",
            amount: "",
            description: "",
            startDate: "",
            endDate: ""
          }]);
          
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);
          setTokenBalance(newTokenBalance);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, batchStreamContract);
          setTokenAllowance(newTokenAllowance);
        }
      }).catch((error: any) => {
        const userFriendlyError = parseWagmiError(error);
        setOverlayMessage(userFriendlyError);
        setOverlayType('batch-error');
      });      
    } catch (error: any) {
      const userFriendlyError = parseWagmiError(error);
      setOverlayMessage(userFriendlyError);
      setOverlayType('batch-error');
    }
  };

  useEffect(() => {
    if (batchStreamWaitItDone && overlayType === 'batch-pending') {
      setOverlayType('batch-success');
    }
    if (batchStreamWaitHasError && overlayType === 'batch-pending') {
      setOverlayMessage(parseWagmiError(batchStreamWaitError));
      setOverlayType('batch-error');
    }
  }, [batchStreamWaitItDone, batchStreamWaitHasError, batchStreamWaitError, overlayType]);

  useEffect(() => {    
    const controller: AbortController = new AbortController();

    async function getTokenInfo(): Promise<void> {
      if(!activeChainId || !session?.address || !token) { return };
            
      try{
        const newTokenBalance: string = await erc20ContractInterface.balanceOf(session?.address);

        if (controller.signal.aborted) {return;}
        
        setTokenBalance(newTokenBalance);

        const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(session?.address, batchStreamContract);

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
  }, [activeChainId, session?.address, erc20ContractInterface, batchStreamContract, token]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCalendar(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeOverlay = () => {
    if (!overlayType?.includes('pending')) {
      setOverlayType(null);
      setOverlayMessage('');
      setOverlayTxHash('');
      setCurrentBatchProgress({current: 0, total: 0});
    }
  };

  const CustomDateInput: React.FC<CustomDateInputProps> = ({ label, value, onChange, error, id, recipientId, type }) => {
    const handleClick = (): void => {
      if (recipientId) {
        setActiveRecipientId(recipientId);
        setShowCalendar(type);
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

  const RecipientCard = React.memo<{ recipient: BatchRecipient; index: number }>(({ recipient, index }) => {
    const [localAddress, setLocalAddress] = useState(recipient.address);
    const [localAmount, setLocalAmount] = useState(recipient.amount);
    const [localDescription, setLocalDescription] = useState(recipient.description);
    
    const debouncedAddress = useDebounced(localAddress, 500);
    const debouncedAmount = useDebounced(localAmount, 300);
    const debouncedDescription = useDebounced(localDescription, 500);

    useEffect(() => {
      if (debouncedAddress !== recipient.address) {
        updateRecipient(recipient.id, 'address', debouncedAddress);
      }
    }, [debouncedAddress, recipient.id, recipient.address]);

    useEffect(() => {
      if (debouncedAmount !== recipient.amount) {
        updateRecipient(recipient.id, 'amount', debouncedAmount);
      }
    }, [debouncedAmount, recipient.id, recipient.amount]);

    useEffect(() => {
      if (debouncedDescription !== recipient.description) {
        updateRecipient(recipient.id, 'description', debouncedDescription);
      }
    }, [debouncedDescription, recipient.id, recipient.description]);

    useEffect(() => {
      if (localAddress !== recipient.address) {
        setLocalAddress(recipient.address);
      }
    }, [recipient.address]);

    useEffect(() => {
      if (localAmount !== recipient.amount) {
        setLocalAmount(recipient.amount);
      }
    }, [recipient.amount]);

    useEffect(() => {
      if (localDescription !== recipient.description) {
        setLocalDescription(recipient.description);
      }
    }, [recipient.description]);

    const {
      isENSName,
      isValidAddress,
      ensResolvedAddress,
      ensError,
      ensLoading,
      ensResolved,
      getFinalRecipientAddress
    } = useRecipientENS({ ...recipient, address: debouncedAddress }, selectedChainId);

    const handleAddressChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalAddress(e.target.value);
    }, []);

    const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalAmount(e.target.value);
    }, []);

    const handleDescriptionChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setLocalDescription(e.target.value);
    }, []);

    const handleDuplicate = useCallback(() => {
      duplicateRecipient(recipient);
    }, [recipient]);

    const handleRemove = useCallback(() => {
      removeRecipient(recipient.id);
    }, [recipient.id]);

    useEffect(() => {
      if (!debouncedAddress.trim()) {
        ensNotificationsRef.current.delete(`success-${recipient.id}`);
        ensNotificationsRef.current.delete(`error-${recipient.id}`);
        sonnerToast.dismiss(`ens-resolving-${recipient.id}`);
        return;
      }

      if (isENSName && ensLoading) {
        sonnerToast.loading(`Resolving ENS name "${debouncedAddress}"...`, {
          id: `ens-resolving-${recipient.id}`,
        });
      }
      
      if (isENSName && ensResolved && ensResolvedAddress) {
        const notificationKey = `success-${recipient.id}-${ensResolvedAddress}`;
        if (!ensNotificationsRef.current.has(notificationKey)) {
          sonnerToast.success(`ENS resolved: ${debouncedAddress} → ${ensResolvedAddress.slice(0, 6)}...${ensResolvedAddress.slice(-4)}`, {
            id: `ens-resolving-${recipient.id}`,
          });
          ensNotificationsRef.current.add(notificationKey);
        }
      }
      
      if (isENSName && ensError) {
        const notificationKey = `error-${recipient.id}-${debouncedAddress}`;
        if (!ensNotificationsRef.current.has(notificationKey)) {
          sonnerToast.error(`Failed to resolve ENS name "${debouncedAddress}". Please check spelling or use a direct wallet address.`, {
            id: `ens-resolving-${recipient.id}`,
          });
          ensNotificationsRef.current.add(notificationKey);
        }
      }
    }, [isENSName, ensLoading, ensResolved, ensResolvedAddress, ensError, debouncedAddress, recipient.id]);

    useEffect(() => {
      return () => {
        sonnerToast.dismiss(`ens-resolving-${recipient.id}`);
      };
    }, [recipient.id]);

    const streamPreview = useMemo(() => {
      if (!localAmount || !recipient.startDate || !recipient.endDate || !token) return null;
      
      const start = new Date(recipient.startDate).getTime();
      const end = new Date(recipient.endDate).getTime();
      const durationSeconds = (end - start) / 1000;
      
      if (durationSeconds <= 0) return null;
      
      const perSecond = parseFloat(localAmount) / durationSeconds;
      const perDay = perSecond * 86400;
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
      
      return { perDay, days };
    }, [localAmount, recipient.startDate, recipient.endDate, token]);

    return (
      <div className="p-4 border rounded-lg space-y-4 bg-muted/10">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Recipient {index + 1}
          </span>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDuplicate}
              className="text-slate-500 hover:text-slate-700"
            >
              <Copy className="w-4 h-4" />
            </Button>
            
            {recipients.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Recipient Address or ENS Name</Label>
            <Input
              placeholder="0x... or name.eth"
              value={localAddress}
              onChange={handleAddressChange}
              className={errors[`recipient-${index}-address`] ? 'border-red-500' : ''}
            />
            {errors[`recipient-${index}-address`] && (
              <p className="text-sm text-red-500">{errors[`recipient-${index}-address`]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Amount ({token?.text})</Label>
            <Input
              type="number"
              placeholder="0.00"
              value={localAmount}
              onChange={handleAmountChange}
              className={errors[`recipient-${index}-amount`] ? 'border-red-500' : ''}
            />
            {errors[`recipient-${index}-amount`] && (
              <p className="text-sm text-red-500">{errors[`recipient-${index}-amount`]}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CustomDateInput
            id={`startDate-${recipient.id}`}
            label="Start Date & Time"
            value={recipient.startDate}
            onChange={(value) => updateRecipient(recipient.id, 'startDate', value)}
            error={errors[`recipient-${index}-startDate`]}
            recipientId={recipient.id}
            type="start"
          />

          <CustomDateInput
            id={`endDate-${recipient.id}`}
            label="End Date & Time"
            value={recipient.endDate}
            onChange={(value) => updateRecipient(recipient.id, 'endDate', value)}
            error={errors[`recipient-${index}-endDate`]}
            recipientId={recipient.id}
            type="end"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor={`description-${recipient.id}`} className="text-foreground">Description (Optional)</Label>
          <Textarea 
            id={`description-${recipient.id}`}
            onChange={handleDescriptionChange}
            value={localDescription}
            placeholder="Payment for services rendered..."
            className="bg-muted/20 border-border/50 focus:border-primary resize-none"
            rows={3}
          />
        </div>

        {streamPreview && (
          <div className="mt-4 p-3 bg-card/60 backdrop-blur-sm rounded-xl border border-border/50 shadow-lg">
            <div className="text-sm text-blue-800 font-medium mb-2">Stream Preview</div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-blue-600">Rate:</span>
                <div className="font-mono">
                  {streamPreview.perDay.toFixed(4)} {token?.text}/day
                </div>
              </div>
              <div>
                <span className="text-blue-600">Duration:</span>
                <div className="font-mono">
                  {streamPreview.days} days
                </div>
              </div>
            </div>
          </div>
        )}

        {debouncedAddress && (
          <div className="flex items-center gap-2 text-sm">
            {isValidAddress ? (
              <div className="flex items-center gap-1 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span>Valid address</span>
              </div>
            ) : isENSName ? (
              ensLoading ? (
                <div className="flex items-center gap-1 text-blue-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Resolving ENS name...</span>
                </div>
              ) : ensResolved && ensResolvedAddress ? (
                <div className="flex items-center gap-1 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>ENS resolved: {ensResolvedAddress.slice(0, 6)}...{ensResolvedAddress.slice(-4)}</span>
                </div>
              ) : ensError ? (
                <div className="flex items-center gap-1 text-red-500">
                  <AlertCircle className="w-4 h-4" />
                  <span>ENS resolution failed</span>
                </div>
              ) : null
            ) : (
              <div className="flex items-center gap-1 text-red-500">
                <AlertCircle className="w-4 h-4" />
                <span>Invalid address format</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  });

  const recipientCards = useMemo(() => 
    recipients.map((recipient, index) => (
      <RecipientCard 
        key={recipient.id}
        recipient={recipient} 
        index={index} 
      />
    )), 
    [recipients, errors, token, selectedChainId, updateRecipient, duplicateRecipient, removeRecipient]
  );

  const CalendarOverlay: React.FC = () => {
    if (!showCalendar) return null;

    const days: (Date | null)[] = getDaysInMonth(currentMonth);

    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-50">
        <div 
          ref={calendarRef}
          className="text-center space-y-6 p-8 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-2xl max-w-md mx-4"
        >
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

          <div className="space-y-2">
            <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Select {showCalendar === 'start' ? 'Start' : 'End'} Date
            </h2>
          </div>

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

          <div className="space-y-4">
            <div className="grid grid-cols-7 gap-1">
              {weekdays.map((day: string) => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
                  {day}
                </div>
              ))}
            </div>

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
            description: "Please confirm the transaction in your wallet. This allows our batch streaming contract to transfer tokens on your behalf when creating streams.",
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
            subtitle: `${token?.text || 'Token'} Ready for Batch Streaming`,
            description: "Perfect! Token approval completed successfully. You can now create your batch streams with confidence.",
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
        case 'batch-pending':
          return {
            icon: Users,
            iconClass: "w-12 h-12 text-crypto-orange drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-crypto-orange/30 via-crypto-orange/20 to-crypto-orange/10 border-crypto-orange/40",
            title: "Creating Batch Streams",
            subtitle: `Processing ${validRecipientsCount} streams`,
            description: "Your batch streams are being created and deployed to the blockchain. Please proceed to confirm the transaction.",
            showClose: false,
            showRetry: false,
            primaryColor: "crypto-orange",
            bgGradient: "from-crypto-orange/20 via-crypto-orange/10 to-transparent",
            pulseColor: "crypto-orange",
            showAnimation: true
          };
        case 'batch-success':
          return {
            icon: CheckCircle,
            iconClass: "w-12 h-12 text-emerald-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-emerald-400/30 via-emerald-400/20 to-emerald-400/10 border-emerald-400/40",
            title: "Batch Streams Created!",
            subtitle: `Successfully created batch streams`,
            description: "All your batch streams have been deployed successfully and are now active. Recipients can immediately start receiving tokens according to your schedule.",
            showClose: true,
            showRetry: false,
            primaryColor: "emerald-400",
            bgGradient: "from-emerald-400/20 via-emerald-400/10 to-transparent",
            pulseColor: "emerald-400",
            showAnimation: false
          };
        case 'batch-error':
          return {
            icon: AlertTriangle,
            iconClass: "w-12 h-12 text-red-400 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-red-400/30 via-red-400/20 to-red-400/10 border-red-400/40",
            title: "Batch Creation Failed",
            subtitle: "Unable to Create Streams",
            description: overlayMessage || 'Batch stream creation failed. Please verify your inputs and try again.',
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
          className="relative text-center space-y-8 p-8 rounded-3xl bg-card/90 backdrop-blur-xl border border-border/30 shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          <div 
            className={`absolute inset-0 bg-gradient-to-br ${bgGradient} pointer-events-none`}
            style={{
              animation: showAnimation ? 'pulse 3s ease-in-out infinite' : undefined
            }}
          />
          
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }} />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex justify-center flex-1">
              <div className={`relative p-6 rounded-2xl ${iconBg} border-2 backdrop-blur-sm`}>
                {showAnimation && (
                  <Loader2 className="absolute inset-2 w-10 h-10 text-white/20 animate-spin" />
                )}
                <Icon className={iconClass} />
                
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

          {overlayType === 'batch-pending' && (
            <div className="space-y-3 relative z-10">
              <div className="w-full bg-muted/20 rounded-full h-2 overflow-hidden backdrop-blur-sm border border-border/10">
                <div 
                  className="h-full rounded-full bg-crypto-orange transition-all duration-500 ease-out"
                  style={{
                    width: `${(currentBatchProgress.current / currentBatchProgress.total) * 100}%`
                  }}
                />
              </div>
              
              <div className="flex justify-center space-x-1">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-crypto-orange rounded-full animate-bounce"
                    style={{
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: '1s'
                    }}
                  />
                ))}
              </div>
            </div>
          )}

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

          {(showRetry || showClose) && (
            <div className="flex gap-4 pt-2 relative z-10">
              {showRetry && (
                <Button
                  onClick={() => {
                    closeOverlay();
                    if (overlayType === 'approval-error') {
                      handleAssetApproval();
                    } else if (overlayType === 'batch-error') {
                      createBatchStreams();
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

  const hasSufficientBalance = useMemo(() => {
    if (!token || !tokenBalance || totalAmount <= 0) return true;
    
    try {
      const totalAmountBN = parseUnits(totalAmount.toString(), token.decimals);
      const balanceBN = BigNumber.from(tokenBalance);
      return balanceBN.gte(totalAmountBN);
    } catch {
      return false;
    }
  }, [token, tokenBalance, totalAmount]);

  const hasSufficientAllowance = useMemo(() => {
    if (!token || totalAmount <= 0) return false;
    
    try {
      const totalAmountBN = parseUnits(totalAmount.toString(), token.decimals);
      return tokenAllowance.gte(totalAmountBN);
    } catch {
      return false;
    }
  }, [token, tokenAllowance, totalAmount]);

if(activeChainId !== lineaMainnetChainId){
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
              Unlock Batch Stream Features
            </p>
          </div>
          
          <div className="space-y-4">
            <p className="text-muted-foreground text-base leading-relaxed px-2">
              Batch streams are exclusively available on Linea network for optimal performance and lower fees.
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
    <div className="space-y-8">
      <div className="space-y-2 flex flex-row items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Create Multiple Streams
          </h1>
          <p className="text-muted-foreground">
            Set up automated token streams for multiple recipients at once.
             {/* Perfect for payroll, 
            vesting schedules, or batch payments. */}
          </p>
        </div>
        <div>
          <Button>
            <Link href="/dashboard/streams/create" className="flex flex-row items-center justify-start gap-2">
              <Plus  className="h-5 w-5"/>
              Create Single Stream
            </Link>
          </Button>
        </div>

      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-crypto-orange" />
            Basic Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label>Token</Label>
              <Select value={token?.id} onValueChange={(value) => handleAssetSelection(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {
                    tokens.map((token) =>(
                      <SelectItem key={token.id} value={token.id}>
                        <div className="flex flex-row items-start gap-2">
                          <Image 
                            src={token.image} 
                            alt={token.text} 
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
              {isTokenSelected && (
                <div className="flex flex-row justify-between">
                  <small className="bg-gradient-primary bg-clip-text text-transparent">Balance:</small> 
                  <small className="bg-gradient-primary bg-clip-text text-transparent">
                    {humanTokenBalance()} {token?.text}
                  </small>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Recipients ({recipients.length})
            </CardTitle>
            
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVImport}
                className="hidden"
                id="csv-import"
              />
              
              <div className="group relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 border-dashed border-muted-foreground/30 text-muted-foreground bg-muted/10 cursor-not-allowed transition-none"
                  disabled
                  onClick={() => document.getElementById('csv-import')?.click()}
                >
                  <Upload className="w-4 h-4" />
                  Import CSV
                </Button>
                
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-popover border border-border rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                  <div className="text-sm font-medium text-popover-foreground">CSV Import</div>
                  <div className="text-xs text-muted-foreground">Coming Soon</div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-border"></div>
                </div>
              </div>
              
              <div className="group relative">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2 border-dashed border-muted-foreground/30 text-muted-foreground bg-muted/10 cursor-not-allowed transition-none"
                  disabled
                  onClick={exportToCSV}
                >
                  <Download className="w-4 h-4" />
                  Export CSV
                </Button>
                
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-popover border border-border rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                  <div className="text-sm font-medium text-popover-foreground">CSV Export</div>
                  <div className="text-xs text-muted-foreground">Coming Soon</div>
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-border"></div>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {recipientCards}

          <Button
            onClick={addRecipient}
            variant="outline"
            className="w-full flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Recipient
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50 mb-20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Batch Summary</h3>
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  <span>{validRecipientsCount} recipients</span>
                </div>
                <div className="flex items-center gap-1">
                  <Coins className="w-4 h-4" />
                  <span>{totalAmount.toFixed(2)} {token?.text}</span>
                </div>
                {!hasSufficientBalance && (
                  <div className="flex items-center gap-1 text-red-500">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Insufficient balance</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              {hasSufficientAllowance && (
                <Button
                  onClick={selectedChainId && activeChainId != selectedChainId ? openChainModal : handleAssetApproval}
                  disabled={approveLoading || approvalWaitIsLoading || !hasSufficientBalance || validRecipientsCount === 0}
                  className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow"
                >
                  {selectedChainId && activeChainId != selectedChainId ? `Switch to ${selectedChain.name}` :
                   !hasSufficientBalance ? `Insufficient ${token?.text} balance` :
                   approvalWaitIsLoading ? "Processing..." : 
                   !totalAmount ? `Enter ${token?.text} Amount`:
                   `Approve ${token?.text}`
                  }
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}

              {hasSufficientAllowance && (
                <Button
                  onClick={selectedChainId && activeChainId != selectedChainId ? openChainModal : createBatchStreams}
                  disabled={batchStreamTxPending || batchStreamWaitIsLoading || !hasSufficientBalance || validRecipientsCount === 0}
                  className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow"
                >
                  {selectedChainId && activeChainId != selectedChainId ? `Switch to ${selectedChain.name}` :
                   !hasSufficientBalance ? `Insufficient ${token?.text} balance` :
                   !totalAmount ? `Enter ${token?.text} Amount` :
                   batchStreamWaitIsLoading ? "Processing..." : 
                   `Create ${validRecipientsCount} Streams`
                  }
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <CalendarOverlay />
      <StatusOverlay />
    </div>
  );
}