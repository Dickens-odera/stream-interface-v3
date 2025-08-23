"use client"

import { useState } from "react";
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
  Calculator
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
import { isAddress } from "ethers";
import { BigNumber } from "@ethersproject/bignumber";
import { getTokens, TokenItem } from "@/helpers/tokens";

interface WithdrawTerminalProps {
  tokenSymbol: string;
  availableAmount: string;
  streamRate: string;
  totalAmount: string;
  tokenDecimals?: number
  chainId?: number;
  streamContractAddress?: string;
  streamContractAbi?: any;
}

export default function WithdrawTerminal({
  tokenSymbol,
  availableAmount,
  streamRate,
  totalAmount,
  tokenDecimals,
  chainId
}: WithdrawTerminalProps) {
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [sliderValue, setSliderValue] = useState([0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const chain = useGetStreamChain(chainId as number);

  const available = parseFloat(availableAmount);
  const maxWithdraw = available;
  
  // Calculate percentage
  const percentage = withdrawAmount ? (parseFloat(withdrawAmount) / available) * 100 : 0;
  
  // Quick amount buttons
  const quickAmounts = [25, 50, 75, 100];
  
  const handleQuickAmount = (percent: number) => {
    const amount = (available * percent / 100).toFixed(10);
    setWithdrawAmount(amount);
    setSliderValue([percent]);
  };

  const handleSliderChange = (value: number[]) => {
    setSliderValue(value);
    const amount = (available * value[0] / 100).toFixed(10);
    setWithdrawAmount(amount);
  };

  const handleAmountChange = (value: string) => {
    setWithdrawAmount(value);
    if (value && !isNaN(parseFloat(value))) {
      const percent = Math.min((parseFloat(value) / available) * 100, 100);
      setSliderValue([percent]);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid withdrawal amount",
        variant: "destructive",
      });
      return;
    }

    if (parseFloat(withdrawAmount) > available) {
      toast({
        title: "Insufficient Balance",
        description: "Withdrawal amount exceeds available balance",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    // Simulate transaction
    setTimeout(() => {
      setIsProcessing(false);
      toast({
        title: "Withdrawal Initiated",
        description: `${withdrawAmount} ${tokenSymbol} withdrawal submitted successfully`,
      });
      setWithdrawAmount("");
      setSliderValue([0]);
    }, 2000);
  };

  return (
    <Card className="bg-gradient-cosmic border-crypto-cyan/20 shadow-glow">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl">
          <ArrowDownToLine className="w-6 h-6 text-crypto-cyan" />
          <span className="bg-gradient-primary bg-clip-text text-transparent">
            Withdraw
          </span>
          {/* <Badge className="bg-green-500/20 text-green-400 border-green-500/50 ml-auto">
            LIVE
          </Badge> */}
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
              {available.toString()} {tokenSymbol}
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
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="font-mono text-sm text-green-400">ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Amount Input Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Withdrawal Amount</label>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calculator className="w-3 h-3" />
              Max: {available.toString()} {tokenSymbol}
            </div>
          </div>
          
          <div className="relative">
            <Input
              type="number"
              placeholder="0.00"
              value={withdrawAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="h-14 text-2xl font-mono bg-black/40 border-crypto-cyan/30 focus:border-crypto-cyan pr-20"
              step="0.01"
              max={available}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground font-mono">
              {tokenSymbol}
            </div>
          </div>

          {/* Percentage Display */}
          {percentage > 0 && (
            <div className="flex items-center justify-center gap-2 text-sm">
              <span className="font-mono text-crypto-cyan flex flex-row items-center gap-1">
                {percentage.toFixed(2)}  <Percent className="w-4 h-4 text-crypto-cyan" /> of available balance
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
              className="h-12 bg-muted/10 border-crypto-cyan/30 hover:bg-crypto-cyan/20 hover:border-crypto-cyan"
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
            <span className="font-mono text-crypto-cyan">{sliderValue[0].toFixed(0)}%</span>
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
            <span>{available.toString()} {tokenSymbol}</span>
          </div>
        </div>

        {/* Transaction Preview */}
        {withdrawAmount && parseFloat(withdrawAmount) > 0 && (
          <div className="p-4 rounded-lg bg-crypto-cyan/5 border border-crypto-cyan/20 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-crypto-cyan">
              <TrendingDown className="w-4 h-4" />
              Transaction Preview
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Amount to withdraw:</span>
                <div className="font-mono font-bold">{withdrawAmount.toString()} {tokenSymbol}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Remaining Available:</span>
                <div className="font-mono font-bold">
                  {available - parseFloat(withdrawAmount)} {tokenSymbol}
                </div>
              </div>
              {/* <div>
                <span className="text-muted-foreground">Est. Gas Fee:</span>
                <div className="font-mono text-crypto-orange">~0.002 ETH</div>
              </div> */}
              <div>
                <span className="text-muted-foreground">Network:</span>
                <div className="flex flex-row justify-start items-center gap-2">
                  <Image src={chain?.logoUri as string} alt="chainLogo" width={25} height={25} className="rounded-full h-5 w-5" />
                  <span className="font-mono">{chain?.name as string}</span>
                </div>
                
              </div>
            </div>
          </div>
        )}

        {/* Execute Button */}
        <Button
          onClick={handleWithdraw}
          disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > available || isProcessing}
          className="w-full h-14 text-lg font-bold bg-gradient-primary hover:opacity-90 transition-all"
        >
          {isProcessing ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Processing Withdrawal...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ArrowDownToLine className="w-5 h-5" />
              Execute Withdrawal
            </div>
          )}
        </Button>

        {/* Disclaimer */}
        <div className="text-xs text-muted-foreground text-center p-3 bg-muted/10 rounded-lg border border-border/50">
          <p>
            ⚠️ Withdrawals are irreversible. Make sure you're withdrawing to the correct address.
            Gas fees will be deducted from your wallet balance.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}