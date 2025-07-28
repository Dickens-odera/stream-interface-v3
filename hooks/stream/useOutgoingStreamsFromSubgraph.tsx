import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useAccount, useChainId } from "wagmi";
import { getOutgoingStreams } from "@/graphql/stream";
import type { IncomingStreamData } from "@/graphql/stream";

const useOutGoingStreamsFromSubgraph = () => {
    const chainId = useChainId()
    const { address, isConnected } = useAccount()
    const [ outgoingStreams, setOutgoingStreams ] = useState<IncomingStreamData[]>([]);

    const refreshStreams = useCallback(async (): Promise<void> => {
        if (!chainId || !address ||!isConnected) {
          return;
        }
    
        const newOutgoingStreams = await getOutgoingStreams(chainId, address);
        setOutgoingStreams(newOutgoingStreams);
      }, [chainId, address, isConnected]);


    useEffect(() => {
        void refreshStreams();
        const intervalId = setInterval(refreshStreams, 10 * 1000);
        return () => {
          clearInterval(intervalId);
        };
      }, [refreshStreams]);
    
    return outgoingStreams;
}

export default useOutGoingStreamsFromSubgraph;