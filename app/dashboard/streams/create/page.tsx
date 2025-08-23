'use client';

import { useCallback, useMemo, useState, useEffect, ChangeEventHandler, HTMLProps, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Calendar, DollarSign, Settings, Zap, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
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
import { isAddress } from "ethers";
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

interface CustomDateInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id: string;
}

type CalendarType = 'start' | 'end' | null;

export default function NewStream() {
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

  const [activeStreamContract, activeStreamContractAbi] = useActiveStreamContractByChainId(selectedChainId)
  const {address: currentUserAddress} = useAccount()

  const erc20ContractInterface: Contract = useGetContractByChainId(false, erc20ABI, selectedChainId, token?.value)

  const DEFAULT_ERC20_DECIMALS = 18;

  const initialChain = SUPPORTED_CHAINS.find((chain) => chain.id == selectedChainId);

  const [selectedChain, setSelectedChain] = useState<ChainProps>(initialChain as ChainProps)

  const { toast } = useToast();

  const {openChainModal, chainModalOpen} = useChainModal()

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

      localStorage.setItem('streamDraft', JSON.stringify(draftData));
      sonnerToast.success("Draft saved successfully!");
  }, [recipient, getFinalRecipientAddress, amount, token, description, startDate, endDate, streamType, selectedChainId]);

  const handleSaveDrafts = useCallback(() => {
    //const draftData: Omit<StreamDraft, 'id' | 'createdAt'> = {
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

    const existingDrafts = JSON.parse(localStorage.getItem('streamDrafts') || '[]');
    const updatedDrafts = [...existingDrafts, draftData];

    localStorage.setItem('streamDrafts', JSON.stringify(updatedDrafts));
    toast({
      title: `Success`,
      description: `Draft saved successfully!`,
      variant: "default"
    })
  }, [recipient, getFinalRecipientAddress, amount, token, description, startDate, endDate, streamType, selectedChainId]);

  const getDrafts = useCallback(() => {
    return JSON.parse(localStorage.getItem('streamDrafts') || '[]');
  }, []);

  const deleteDraft = useCallback((draftId: string) => {
    const existingDrafts = JSON.parse(localStorage.getItem('streamDrafts') || '[]');
    const updatedDrafts = existingDrafts.filter((draft: StreamDraft) => draft.id !== draftId);
    localStorage.setItem('streamDrafts', JSON.stringify(updatedDrafts));
  }, []);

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

  const handleAssetApproval = () =>{
      try{
        submitApprovalRequestAsync({
          address: token?.value as `0x${string}`,
          abi: erc20ABI,
          functionName: 'approve',
          chainId: selectedChainId,
          args: [activeStreamContract as `0x${string}`, amount], //MaxUint256.toString()
        }).then(async(response) =>{
          if(approveIsSuccess){
            toast({
              title: `${token?.text} Approval`,
              description: `Spending cap approved for ${amount} ${token?.text}`,
              variant: "default"
            })
          }
             
        const newTokenBalance: string =  await erc20ContractInterface.balanceOf(currentUserAddress);
        setTokenBalance(newTokenBalance);
        const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(currentUserAddress, activeStreamContract);
        setTokenAllowance(newTokenAllowance);

        }).catch((error: any) =>{
          let errorMessage: string = "";
          if(error instanceof Error){
            errorMessage = error.message;
          }else if(error instanceof WagmiError){
            errorMessage = error.shortMessage;
          }else{
            errorMessage = `${token?.text} spending cap approval failed, please try again`;
          }

          if(approvalError != null){
            toast({
              title: `${token?.text} Approval`,
              description: `${errorMessage}`,
              variant: "destructive"
            })
          
          }else{
            toast({
              title: `${token?.text} Approval`,
              description: `${error?.message}`,
              variant: "destructive"
            })
          }
        })
      }catch(error:any){
          toast({
              title: `${token?.text} Approval`,
              description: `${error?.message}`,
              variant: "destructive"
          })
      }
    }

    const { isLoading: isConfirmingApproval, isSuccess: isConfirmed } =
      useWaitForTransactionReceipt({
        hash: tokenApprovalTxHash
    })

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

    const createStream = () =>{
      if (!validateForm()) {
        toast({
          title: "Error",
          description: "Please check that all fields are filled correctly",
          variant: "destructive"
        })
        return;
      }

      const finalRecipientAddress = getFinalRecipientAddress();

      try{
        submitNewStreamTxAsync({
          address: activeStreamContract as `0x${string}`,
          abi: activeStreamContractAbi,
          functionName: "createStream",
          chainId: selectedChainId,
          args: [finalRecipientAddress, streamDeposit.toString(), token?.value as `0x${string}`, streamStartTime.toString(), streamStopTime.toString()],
        }).then(async(response: any) =>{
          setAmount("0")
          setRecipient("")
          setStartDate("")
          setEndDate("")
          
          if(streamCreated){
            toast({
              title: "Success",
              description: "Stream created successfully",
              variant: "default"
            })
          }
          
          const newTokenBalance: string =  await erc20ContractInterface.balanceOf(currentUserAddress);
          setTokenBalance(newTokenBalance);
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(currentUserAddress, activeStreamContract);
          setTokenAllowance(newTokenAllowance);

        }).catch((error: any) =>{
            if(streamCreationTxError != null){
              toast({
                title: `Error`,
                description: `${(streamCreationTxError as BaseError).shortMessage}`,
                variant: "destructive"
              })
            }else{
              toast({
                title: `Error`,
                description: `${error?.message}`,
                variant: "destructive"
              })
            }
        })
      }catch(error: any){
          toast({
            title: `Error`,
            description: `${error?.message}`,
            variant: "destructive"
        })
      }
    }

    useEffect(() => {    
      const controller: AbortController = new AbortController();
  
      async function getTokenInfo(): Promise<void> {
        if(!activeChainId || !currentUserAddress) { return };
  
        if(!token || token == undefined){return;}
              
        try{
          const newTokenBalance: string = await erc20ContractInterface.balanceOf(currentUserAddress);
  
          if (controller.signal.aborted) {return;}
          
          setTokenBalance(newTokenBalance);
  
          const newTokenAllowance: BigNumber = await erc20ContractInterface.allowance(currentUserAddress, activeStreamContract);
  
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
  }, [activeChainId, currentUserAddress, erc20ContractInterface, activeStreamContract, token]);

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
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Create New Stream
        </h1>
        <p className="text-muted-foreground">
          Set up real-time token streaming for payments, vesting, or salary distribution.
        </p>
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

            {/* Stream Preview */}
            <div className="p-4 bg-gradient-cosmic rounded-lg border border-border/50">
              <h4 className="font-medium text-foreground mb-3">Stream Preview</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Recipient:</span>
                  <span className="text-crypto-cyan font-mono text-xs max-w-[200px] truncate">
                    {isENSName && ensResolvedAddress ? (
                      <div className="text-right">
                        <div>{recipient}</div>
                        <div className="text-xs text-muted-foreground">
                          {ensResolvedAddress.slice(0, 6)}...{ensResolvedAddress.slice(-4)}
                        </div>
                      </div>
                    ) : isValidAddress ? (
                      <div className="text-right">
                        <div>{recipient.slice(0, 6)}...{recipient.slice(-4)}</div>
                      </div>
                    ) : (
                      "Not Set"
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount:</span>
                    {
                      isTokenSelected && (
                        <span 
                          className="text-crypto-cyan font-mono">
                            {parseFloat(amount) > 0 ? (parseFloat(amount)  / Math.pow(10, token?.decimals as number)).toFixed(2): 0} {token?.text}
                        </span>
                      )
                    }
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate per second:</span>
                  <span className="text-crypto-cyan font-mono">
                    {
                      isTokenSelected && (
                          <>
                            {streamRates.perSecond} {token?.text}
                          </>
                      )
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Start Date:</span>
                  <span className="text-crypto-cyan font-mono">{startDate ? format(new Date(startDate), "PPpp"): "Not Set"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">End Date:</span>
                  <span className="text-crypto-cyan font-mono">{endDate ? format(new Date(endDate), "PPpp"): "Not Set"}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <Button 
          variant="outline" 
          className="px-8"
          onClick={handleSaveDrafts}
        >
          Save as Draft
        </Button>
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
      <CalendarOverlay />

    </div>
  );
}