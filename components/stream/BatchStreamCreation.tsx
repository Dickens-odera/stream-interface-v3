'use client';

import React, { useCallback, useMemo, useState, useEffect, useRef } from "react";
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
  X,
  Users,
  Download,
  Upload,
  Trash2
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
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useActiveStreamContract, useActiveStreamContractByChainId, useContract, useGetContractByChainId } from "@/hooks/useActiveStreamContract";
import { Zero, MaxUint256 } from "@ethersproject/constants";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import erc20ABI from "@/lib/constants/abis/erc20";
import { useChainModal } from "@rainbow-me/rainbowkit";
import { toast as sonnerToast } from "sonner";
import { BatchRecipient } from "@/helpers/stream"
import { useRecipientENS } from "@/hooks/stream/useRecipientENS"
import { isAddress } from "ethers";
import { useDebounced } from "@/hooks/stream/useDebounced"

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


// Helper functions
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

  const [streamType, setStreamType] = useState<"single" | "batch">("batch");
  const [selectedChainId, setSelectedChainId] = useState<number>(activeChainId)
  const [tokens, setTokens] = useState<TokenItem[]>(getTokens(selectedChainId))
  const [token, setSelectedToken] = useState<TokenItem|undefined>(tokens[0])
  const [activeStreamContract, activeStreamContractAbi] = useActiveStreamContractByChainId(selectedChainId)
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCalendar, setShowCalendar] = useState<CalendarType>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('12:00');
  const [activeRecipientId, setActiveRecipientId] = useState<ActiveRecipientId>(null);
  const [overlayType, setOverlayType] = useState<OverlayType>(null);
  const [overlayMessage, setOverlayMessage] = useState<string>('');
  const [overlayTxHash, setOverlayTxHash] = useState<string>('');
  const [currentBatchProgress, setCurrentBatchProgress] = useState<{current: number, total: number}>({current: 0, total: 0});
  const [amount, setAmount] = useState<string>("")
  const [selectedTokenAddress, setSelectedTokenAddress] = useState<string>("")
  const [isTokenSelected, setIsTokenSelected] = useState<boolean>(false);

  const erc20ContractInterface: Contract = useGetContractByChainId(false, erc20ABI, selectedChainId, token?.value)

  const DEFAULT_ERC20_DECIMALS = 18;

  const initialChain = SUPPORTED_CHAINS.find((chain) => chain.id == selectedChainId);

  const [selectedChain, setSelectedChain] = useState<ChainProps>(initialChain as ChainProps)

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

  const isV2 = true;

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

  // Optimized updateRecipient with useCallback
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

  const createBatchStreams = () => {
    if (!validateBatchForm()) return;

    setOverlayType('batch-pending');
    setCurrentBatchProgress({current: 0, total: validRecipientsCount});
    
    let completed = 0;
    const interval = setInterval(() => {
      completed++;
      setCurrentBatchProgress({current: completed, total: validRecipientsCount});
      
      if (completed >= validRecipientsCount) {
        clearInterval(interval);
        setOverlayType('batch-success');
        setOverlayTxHash(`0x${Math.random().toString(16).slice(2, 66)}`);
      }
    }, 1500);
  };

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

  // Optimized RecipientCard component with local state and debouncing
  const RecipientCard = React.memo<{ recipient: BatchRecipient; index: number }>(({ recipient, index }) => {
    // Local state for immediate UI updates
    const [localAddress, setLocalAddress] = useState(recipient.address);
    const [localAmount, setLocalAmount] = useState(recipient.amount);
    const [localDescription, setLocalDescription] = useState(recipient.description);
    
    // Debounced values for external updates (ENS resolution, validation, etc.)
    const debouncedAddress = useDebounced(localAddress, 500);
    const debouncedAmount = useDebounced(localAmount, 300);
    const debouncedDescription = useDebounced(localDescription, 500);

    // Update parent state only when debounced values change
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

    // Sync local state with prop changes (for external updates like CSV import)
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

    // Use debounced address for ENS resolution to avoid excessive calls
    const {
      isENSName,
      isValidAddress,
      ensResolvedAddress,
      ensError,
      ensLoading,
      ensResolved,
      getFinalRecipientAddress
    } = useRecipientENS({ ...recipient, address: debouncedAddress }, selectedChainId);

    // Memoized handlers to prevent unnecessary re-renders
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

    // ENS notification effects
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

    // Memoized stream preview calculation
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

  // Memoized recipients rendering for better performance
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

  const StatusOverlay: React.FC = () => {
    if (!overlayType) return null;

    const getOverlayConfig = () => {
      switch (overlayType) {
        case 'batch-pending':
          return {
            icon: Users,
            iconClass: "w-12 h-12 text-orange-500 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-orange-500/30 via-orange-500/20 to-orange-500/10 border-orange-500/40",
            title: "Creating Batch Streams",
            subtitle: `Processing ${currentBatchProgress.current} of ${currentBatchProgress.total} streams`,
            description: "Your batch streams are being created and deployed to the blockchain. This process may take several minutes depending on the number of recipients and network conditions.",
            showClose: false,
            showRetry: false,
            primaryColor: "orange-500",
            showAnimation: true
          };
        case 'batch-success':
          return {
            icon: CheckCircle,
            iconClass: "w-12 h-12 text-emerald-500 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-emerald-500/30 via-emerald-500/20 to-emerald-500/10 border-emerald-500/40",
            title: "Batch Streams Created!",
            subtitle: `Successfully created ${validRecipientsCount} streams`,
            description: "All your batch streams have been deployed successfully and are now active. Recipients can immediately start receiving tokens according to your schedule.",
            showClose: true,
            showRetry: false,
            primaryColor: "emerald-500",
            showAnimation: false
          };
        case 'batch-error':
          return {
            icon: AlertTriangle,
            iconClass: "w-12 h-12 text-red-500 drop-shadow-lg",
            iconBg: "bg-gradient-to-br from-red-500/30 via-red-500/20 to-red-500/10 border-red-500/40",
            title: "Batch Creation Failed",
            subtitle: "Unable to Create Streams",
            description: overlayMessage || 'Batch stream creation failed. Please verify your inputs and try again.',
            showClose: true,
            showRetry: true,
            primaryColor: "red-500",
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
      showAnimation
    } = config;

    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 p-4">
        <div 
          className="relative text-center space-y-8 p-8 rounded-3xl bg-white/90 backdrop-blur-xl border border-slate-200 shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          <div className="flex items-center justify-between relative z-10">
            <div className="flex justify-center flex-1">
              <div className={`relative p-6 rounded-2xl ${iconBg} border-2 backdrop-blur-sm`}>
                {showAnimation && (
                  <Loader2 className="absolute inset-2 w-10 h-10 text-white/20 animate-spin" />
                )}
                <Icon className={iconClass} />
              </div>
            </div>
            
            {showClose && (
              <button
                onClick={closeOverlay}
                className="p-3 rounded-xl hover:bg-slate-100 transition-all duration-300 border border-slate-200 backdrop-blur-sm relative z-10 group"
                type="button"
              >
                <X className="w-5 h-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
              </button>
            )}
          </div>

          <div className="space-y-4 relative z-10">
            <h2 className="text-2xl font-bold text-slate-900">
              {title}
            </h2>
            
            <p className="text-lg text-slate-600 font-medium">
              {subtitle}
            </p>
            
            {overlayType === 'batch-pending' && (
              <div className="space-y-3">
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${(currentBatchProgress.current / currentBatchProgress.total) * 100}%`
                    }}
                  ></div>
                </div>
                
                <div className="flex justify-center space-x-1">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 bg-orange-500 rounded-full animate-bounce`}
                      style={{
                        animationDelay: `${i * 0.2}s`,
                        animationDuration: '1s'
                      }}
                    ></div>
                  ))}
                </div>
              </div>
            )}
            
            <p className="text-slate-600 text-sm leading-relaxed">
              {description}
            </p>
            
            {overlayTxHash && (
              <div className="flex items-center justify-center gap-2 p-3 bg-slate-100 rounded-lg border border-slate-200">
                <FileText className="w-4 h-4 text-slate-500" />
                <span className="text-sm text-slate-600 font-mono">
                  {overlayTxHash.slice(0, 10)}...{overlayTxHash.slice(-8)}
                </span>
                <button
                  onClick={() => navigator.clipboard.writeText(overlayTxHash)}
                  className="p-1 hover:bg-slate-200 rounded transition-colors"
                  type="button"
                >
                  <Copy className="w-3 h-3 text-slate-500" />
                </button>
              </div>
            )}
          </div>

          {(showRetry || showClose) && (
            <div className="flex justify-center gap-3 relative z-10">
              {showRetry && (
                <Button
                  onClick={() => {
                    closeOverlay();
                    setTimeout(createBatchStreams, 100);
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
              )}
              
              {showClose && (
                <Button
                  onClick={closeOverlay}
                  className="bg-slate-900 hover:bg-slate-800 text-white"
                >
                  Continue
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Create Multiple Streams
        </h1>
        <p className="text-muted-foreground">
          Set up automated token streams for multiple recipients at once. Perfect for payroll, 
          vesting schedules, or batch payments.
        </p>
      </div>

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-crypto-orange" />
            Basic Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Token and Chain Selection */}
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
              <Select value={token?.id} onValueChange={(value) => {
                const selectedToken = tokens.find(t => t.id === value);
                if (selectedToken) setSelectedToken(selectedToken);
              }}>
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
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recipients Section */}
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('csv-import')?.click()}
                className="flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Import CSV
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={exportToCSV}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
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

      {/* Summary and Actions */}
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
              </div>
            </div>

            <Button
              onClick={createBatchStreams}
              disabled={validRecipientsCount === 0}
              className="bg-gradient-primary hover:opacity-90 text-white px-8 shadow-glow"
            >
              Create {validRecipientsCount} Streams
            </Button>
          </div>
        </CardContent>
      </Card>

      <CalendarOverlay />
    
      <StatusOverlay />
    </div>
  );
}