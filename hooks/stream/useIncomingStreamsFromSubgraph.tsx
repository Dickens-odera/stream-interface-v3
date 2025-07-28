import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useAccount, useChainId, useConnect } from "wagmi";
import { getIncomingStreams } from "@/graphql/stream";
import type { IncomingStreamData } from "@/graphql/stream";

const useIncomingStreamsFromSubgraph = () => {
    const chainId = useChainId()
    const { address, isConnected } = useAccount()
    const { connect } = useConnect()
    const [ incomingStreams, setIncomingStreams ] = useState<IncomingStreamData[]>([]);

    const refreshStreams = useCallback(async (): Promise<void> => {
        if (!chainId || !address ||!isConnected) {
          return;
        }
        
        const newIncomingStreams = await getIncomingStreams(chainId, address);
        setIncomingStreams(newIncomingStreams);
      }, [chainId, address, isConnected]);


    useEffect(() => {
        void refreshStreams();
        const intervalId = setInterval(refreshStreams, 10 * 1000);
        return () => {
          clearInterval(intervalId);
        };
      }, [refreshStreams]);
    
    return incomingStreams;
}

export default useIncomingStreamsFromSubgraph;