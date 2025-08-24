// utils/formatters.ts
import { StreamStatus } from "@/helpers/stream";
import { BigNumber } from "@ethersproject/bignumber";
import { formatUnits, parseUnits } from "@ethersproject/units";

/**
 * Format token amounts with proper decimal handling and thousand separators
 */
export function formatTokenAmount(
  amount: string | BigNumber, 
  decimals: number = 18, 
  options: {
    precision?: number;
    showSymbol?: boolean;
    symbol?: string;
    compact?: boolean;
    showFullPrecision?: boolean;
  } = {}
): string {
  const {
    precision = 6,
    showSymbol = false,
    symbol = '',
    compact = false,
    showFullPrecision = false
  } = options;

  if (!amount || amount.toString() === '0') {
    return `0${showSymbol && symbol ? ` ${symbol}` : ''}`;
  }

  // Convert BigNumber to formatted string
  let formattedAmount: string;
  if (BigNumber.isBigNumber(amount)) {
    formattedAmount = formatUnits(amount, decimals);
  } else {
    formattedAmount = (parseFloat(amount) / Math.pow(10, decimals)).toString();
  }

  const numAmount = parseFloat(formattedAmount);

  // Handle compact notation for large numbers
  if (compact && numAmount >= 1000000) {
    const million = numAmount / 1000000;
    if (million >= 1000) {
      const billion = million / 1000;
      return `${billion.toFixed(2)}B${showSymbol && symbol ? ` ${symbol}` : ''}`;
    }
    return `${million.toFixed(2)}M${showSymbol && symbol ? ` ${symbol}` : ''}`;
  }

  if (compact && numAmount >= 1000) {
    const thousand = numAmount / 1000;
    return `${thousand.toFixed(2)}K${showSymbol && symbol ? ` ${symbol}` : ''}`;
  }

  // Determine precision based on amount size
  let displayPrecision = precision;
  if (!showFullPrecision) {
    if (numAmount >= 1000) {
      displayPrecision = 2;
    } else if (numAmount >= 1) {
      displayPrecision = 4;
    } else if (numAmount >= 0.01) {
      displayPrecision = 6;
    } else {
      displayPrecision = 8;
    }
  }

  // Format with proper thousand separators
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: displayPrecision,
  }).format(numAmount);

  return `${formatted}${showSymbol && symbol ? ` ${symbol}` : ''}`;
}

/**
 * Format streaming rate with appropriate time unit
 */
export function formatStreamRate(
  ratePerSecond: string | BigNumber,
  decimals: number = 18,
  symbol: string = '',
  options: { timeUnit?: 'second' | 'minute' | 'hour' | 'day' | 'auto' } = {}
): string {
  const { timeUnit = 'auto' } = options;
  
  let rate: number;
  if (BigNumber.isBigNumber(ratePerSecond)) {
    rate = parseFloat(formatUnits(ratePerSecond, decimals));
  } else {
    rate = parseFloat(ratePerSecond) / Math.pow(10, decimals);
  }

  // Auto-select best time unit
  let finalRate = rate;
  let unit = 'sec';

  if (timeUnit === 'auto') {
    if (rate < 0.0001) {
      finalRate = rate * 3600; // per hour
      unit = 'hr';
    } else if (rate < 0.01) {
      finalRate = rate * 60; // per minute
      unit = 'min';
    } else {
      finalRate = rate; // per second
      unit = 'sec';
    }
  } else {
    const multipliers = {
      second: 1,
      minute: 60,
      hour: 3600,
      day: 86400
    };
    const units = {
      second: 'sec',
      minute: 'min', 
      hour: 'hr',
      day: 'day'
    };
    finalRate = rate * multipliers[timeUnit];
    unit = units[timeUnit];
  }

  const formatted = formatTokenAmount(
    (finalRate * Math.pow(10, decimals)).toString(),
    decimals,
    { precision: finalRate < 1 ? 8 : 6 }
  );

  return `${formatted} ${symbol}/${unit}`;
}

/**
 * Format dates and times for fintech display
 */
export function formatDateTime(
  timestamp: number | BigNumber | string,
  options: {
    format?: 'full' | 'date' | 'time' | 'relative' | 'compact';
    timezone?: string;
  } = {}
): string {
  const { format = 'full', timezone = Intl.DateTimeFormat().resolvedOptions().timeZone } = options;

  let date: Date;
  if (BigNumber.isBigNumber(timestamp)) {
    date = new Date(timestamp.toNumber() * 1000);
  } else if (typeof timestamp === 'string') {
    date = new Date(parseInt(timestamp) * 1000);
  } else {
    date = new Date(timestamp * 1000);
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  switch (format) {
    case 'relative':
      if (diffSeconds < 60) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();

    case 'date':
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: timezone
      }).format(date);

    case 'time':
      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: timezone
      }).format(date);

    case 'compact':
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: timezone
      }).format(date);

    case 'full':
    default:
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: timezone
      }).format(date);
  }
}

/**
 * Calculate and format duration between two timestamps
 */
export function formatDuration(
  startTime: number | BigNumber,
  endTime: number | BigNumber,
  options: { format?: 'short' | 'long' | 'precise' } = {}
): string {
  const { format = 'short' } = options;

  const start = BigNumber.isBigNumber(startTime) ? startTime.toNumber() : startTime;
  const end = BigNumber.isBigNumber(endTime) ? endTime.toNumber() : endTime;
  
  const diffSeconds = end - start;
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  switch (format) {
    case 'precise':
      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      if (minutes > 0) parts.push(`${minutes}m`);
      if (seconds > 0) parts.push(`${seconds}s`);
      return parts.join(' ') || '0s';

    case 'long':
      if (days > 0) return `${days} day${days > 1 ? 's' : ''}, ${hours}h ${minutes}m`;
      if (hours > 0) return `${hours}h ${minutes}m`;
      if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''}`;
      return `${seconds} second${seconds > 1 ? 's' : ''}`;

    case 'short':
    default:
      if (days > 0) return `${days}d ${hours}h`;
      if (hours > 0) return `${hours}h ${minutes}m`;
      if (minutes > 0) return `${minutes}m`;
      return `${seconds}s`;
  }
}

/**
 * Calculate time remaining from current time to end time
 */
export function formatTimeRemaining(
  endTime: number | BigNumber,
  options: { format?: 'short' | 'long' | 'precise'; showNegative?: boolean } = {}
): string {
  const { format = 'short', showNegative = false } = options;

  const now = Math.floor(Date.now() / 1000);
  const end = BigNumber.isBigNumber(endTime) ? endTime.toNumber() : endTime;
  const remaining = end - now;

  if (remaining <= 0) {
    return showNegative ? `Overdue by ${formatDuration(end, now, { format })}` : 'Completed';
  }

  return formatDuration(now, end, { format });
}

/**
 * Format percentage with proper decimal places
 */
export function formatPercentage(
  value: number,
  options: { precision?: number; showSign?: boolean } = {}
): string {
  const { precision = 2, showSign = false } = options;

  if(value === 100){
    return `${value.toString()}%`;
  }
  
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(precision)}%`;
}

/**
 * Format gas prices and transaction costs
 */
export function formatGas(
  gasUsed: number | string,
  gasPrice: number | string,
  options: { showCost?: boolean; ethPrice?: number } = {}
): string {
  const { showCost = true, ethPrice } = options;
  
  const gas = typeof gasUsed === 'string' ? parseInt(gasUsed) : gasUsed;
  const price = typeof gasPrice === 'string' ? parseFloat(gasPrice) : gasPrice;
  
  const costGwei = (gas * price) / 1e9; // Convert to Gwei
  const costEth = costGwei / 1e9; // Convert to ETH

  if (showCost) {
    let result = `${new Intl.NumberFormat().format(gas)} gas (${costGwei.toFixed(4)} Gwei)`;
    if (ethPrice) {
      const usdCost = costEth * ethPrice;
      result += ` ≈ $${usdCost.toFixed(2)}`;
    }
    return result;
  }

  return new Intl.NumberFormat().format(gas);
}

/**
 * Format addresses with truncation
 */
export function formatAddress(
  address: string,
  options: { 
    startChars?: number; 
    endChars?: number; 
    showCopy?: boolean;
    ensName?: string;
  } = {}
): string {
  const { startChars = 6, endChars = 4, ensName } = options;

  if (ensName) {
    return ensName;
  }

  if (!address || address.length < startChars + endChars) {
    return address;
  }

  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
}

export function formatStreamStatus(status: StreamStatus): string {
  switch (status) {
    case StreamStatus.Created:
      return "Pending Start";
    case StreamStatus.Streaming:
      return "Streaming";
    case StreamStatus.Cancelled:
      return "Cancelled";
    case StreamStatus.Ended:
      return "Completed";
    default:
      return "Unknown";
  }
}

// Currency formatting utilities
export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CNY: '¥',
  // Add more as needed
};

export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  options: { compact?: boolean; precision?: number } = {}
): string {
  const { compact = false, precision = 2 } = options;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: compact ? 0 : precision,
    maximumFractionDigits: precision,
    notation: compact ? 'compact' : 'standard'
  }).format(amount);
}

export const formatRelativeTime = (timestamp: BigNumber, isPastAction: boolean, futureAction: boolean) => {
  const now = new Date();
  const targetDate = new Date(timestamp.toNumber() * 1000);
  const diffInMs = Math.abs(targetDate.getTime() - now.getTime());
  
  // If within 1 minute, show "Just now"
  if (diffInMs < 60 * 1000) {
    return "Just now";
  }
  
  // Calculate time units
  const seconds = Math.floor(diffInMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30.44); // Average days in a month
  const years = Math.floor(days / 365.25); // Account for leap years
  
  let timeText = "";
  
  // Choose the most appropriate unit
  if (years > 0) {
    timeText = `${years} ${years === 1 ? 'year' : 'years'}`;
  } else if (months > 0) {
    timeText = `${months} ${months === 1 ? 'month' : 'months'}`;
  } else if (weeks > 0) {
    timeText = `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
  } else if (days > 0) {
    timeText = `${days} ${days === 1 ? 'day' : 'days'}`;
  } else if (hours > 0) {
    timeText = `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  } else if (minutes > 0) {
    timeText = `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  } else {
    timeText = `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
  }
  
  // Determine if it's past or future
  const isFutureTime = targetDate.getTime() > now.getTime();
  
  if (isFutureTime) {
    const action = futureAction ? "starts" : "ends";
    return `${action.charAt(0).toUpperCase() + action.slice(1)} in ${timeText}`;
  } else {
    const action = isPastAction ? "started" : "ended";
    return `${action.charAt(0).toUpperCase() + action.slice(1)} ${timeText} ago`;
  }
};