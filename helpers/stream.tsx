import { BigNumber } from "@ethersproject/bignumber";
import type { BigNumberish } from "@ethersproject/bignumber";
import { Zero } from "@ethersproject/constants";
import { isFuture, isPast } from "date-fns";

export const CUTOFF_STREAM_ID: BigNumber = BigNumber.from(100000);

export enum StreamStatus {
  Created = 1,
  Streaming = 2,
  Cancelled = 3,
  Ended = 4,
}

export type Cancellation = {
    id: number;
    recipientBalance: BigNumberish;
    recipientInterest: BigNumberish;
    sablierInterest: BigNumberish;
    senderBalance: BigNumberish;
    senderInterest: BigNumberish;
    timestamp: BigNumberish;
    token: Token;
    txhash: string;
  };
  
  export type HumanReadableStream = {
    humanDeposit: string;
    humanStartTime: string;
    humanStopTime: string;
    humanStartTimeOrder: number;
    humanStopTimeOrder: number;
    id: number;
    humanRecipient: string;
    humanSender: string;
    status: StreamStatus;
    token: Token;
  };

  export type StreamTransaction = {
    block: BigNumber;
    event: string;
    id: string;
    timestamp: number;
    txhash: string;
  }

  export type Stream = {
    id: number;
    cancellation: Cancellation | null;
    deposit: string;
    recipient: string;
    sender: string;
    startTime: number;
    stopTime: number;
    timestamp: number;
    token: Token;
    withdrawals: {
      amount: BigNumberish;
    }[];
    txs?: StreamTransaction[]
  };
  
  export type Token = {
    id: string;
    decimals: number;
    symbol: string;
    name: string;
  };
  
  export type TokenItem = {
    address: string;
    decimals: number;
    id: string;
    iconUrl: string; // the token logo
    label: string; // the symbol
  };

  export interface StreamApiData {
    id: number;
    deposit: BigNumber;
    startTime: string;
    stopTime: string;
    recipient: string;
    sender: string;
    timestamp: string;
    tokenAddress: string;
    tokenSymbol: string;
    decimals: number;
    streamedPercentage: string;
    status: "ended" | "active" | "pending" | "cancelled";
    senderBalance: BigNumber;
    recipientBalance: BigNumber;
    ratePerSecond: BigNumber;
    chainId: number;
  }
interface StreamDraft {
  id: string;
  recipient: string;
  resolvedAddress: string;
  amount: string | number;
  token?: TokenItem;
  description: string;
  startDate: Date | string;
  endDate: Date | string;
  streamType: "payment" | "vesting" | "salary";
  chainId: number;
  createdAt: string;
  updatedAt?: string;
}

// Enum for stream draft types
enum StreamType {
  LINEAR = 'payment',
  CLIFF = 'vesting',
  UNLOCK = 'salary',
}

interface StreamDraftToken {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
}
interface StreamDraftWithMetadata extends StreamDraft {
  name?: string; 
  tags?: string[]; 
  isFavorite?: boolean;
  lastModified: string;
  version: number;
}
interface DraftManager {
  saveDraft: (draftData: Omit<StreamDraft, 'id' | 'createdAt'>) => void;
  getDrafts: () => StreamDraft[];
  getDraftById: (id: string) => StreamDraft | null;
  updateDraft: (id: string, updates: Partial<StreamDraft>) => void;
  deleteDraft: (id: string) => void;
  duplicateDraft: (id: string) => StreamDraft;
  clearAllDrafts: () => void;
}
interface DraftValidation {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}
interface DraftFilters {
  streamType?: StreamType;
  chainId?: number;
  dateRange?: {
    from: Date;
    to: Date;
  };
  searchTerm?: string;
  tags?: string[];
}

interface DraftSortOptions {
  field: keyof StreamDraft;
  direction: 'asc' | 'desc';
}

export type {
  StreamDraft,
  StreamDraftWithMetadata,
  StreamDraftToken,
  DraftManager,
  DraftValidation,
  DraftFilters,
  DraftSortOptions
};

export { StreamType };

export type AssetInfo = {
    name: string,
    symbol: string,
    decimals: number,
    address: string
}

export type StreamStatisticsInfo = {
    remainingPercentage: BigNumber,
    streamedPercentage: BigNumber,
    withdrawnPercentage: BigNumber
}

export type StreamBalanceInfo = {
    recipientBalance: BigNumber
    remainingBalance: BigNumber
    senderBalance: BigNumber
    totalAmountStreamed: BigNumber
    totalAmountWithdrawn: BigNumber
}

export type StreamInfoData = {
    asset: AssetInfo
    balances: StreamBalanceInfo,
    createdAt: BigNumber,
    depositedAmount: BigNumber,
    isCancelled: boolean,
    isDepleted: boolean,
    protocolFeeAmount: BigNumber
    recipient: string
    sender: string,
    startTime: BigNumber,
    statistics: StreamStatisticsInfo,
    status: string,
    stopTime: BigNumber,
    streamId: BigNumber,
    tokenAddress: string
    type: string
}

export type OnchainStreamInfoData = {
    sender: string,
    recipient: string,
    deposit: BigNumber,
    tokenAddress: string,
    startTime: BigNumber,
    stopTime: BigNumber,
    remainingBalance: BigNumber,
    ratePerSecond: BigNumber
}

export function getStreamStatus(stream: Stream): StreamStatus {
  const { cancellation, startTime, stopTime } = stream;
  if (cancellation && cancellation.timestamp) {
    return StreamStatus.Cancelled;
  }
  if (isFuture(new Date(startTime * 1000))) {
    return StreamStatus.Created;
  }
  if (isPast(new Date(stopTime * 1000))) {
    return StreamStatus.Ended;
  }
  return StreamStatus.Streaming;
}

export interface BatchRecipient {
  id: string;
  address: string;
  amount: string;
  description: string;
  startDate: string;
  endDate: string;
}