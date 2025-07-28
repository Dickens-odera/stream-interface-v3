import React, { useState, useEffect, useCallback } from 'react'
import { useAccount, useChainId } from "wagmi";
import { getStreamInfo } from "@/graphql/stream";
import type { Stream } from "@/helpers/stream";

const useGetSingleStreamDataFromSubgraph = (id: number) => {
    const chainId  = useChainId()
    const { address, isConnected } = useAccount()
    const [ streamInfo, setStreamInfo ] = useState<Stream>();

    const getStream = useCallback(async (): Promise<void> => {
        if (!chainId || !address || !id || !isConnected) {
          return;
        }
    
        const streamData = await getStreamInfo(chainId, id);
        setStreamInfo(streamData);
      }, [chainId, address, id, isConnected]);

    useEffect(() => {
        void getStream();
      }, [getStream]);
    
    return streamInfo;
}

export default useGetSingleStreamDataFromSubgraph;