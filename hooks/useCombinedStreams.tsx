'use client';

import { useMemo } from "react"
import { StreamApiData } from "@/helpers/stream";

export const useCombinedStreams = (
    outgoingData: StreamApiData[], 
    incomingData: StreamApiData[]
): StreamApiData[] => {
  return useMemo(() => {
    const outgoing = outgoingData || [];
    const incoming = incomingData || [];
    return [...outgoing, ...incoming].sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return timeB - timeA;
    });
  }, [outgoingData, incomingData]);
};