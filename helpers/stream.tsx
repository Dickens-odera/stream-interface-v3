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

  export function getStreamStatus(stream: Stream): StreamStatus {
    const { cancellation, startTime, stopTime } = stream;
    if (cancellation !== null) {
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
  