import React, { useState, useEffect, useCallback } from 'react'
import { useAccount, useChainId } from "wagmi";
import { getStreamInfo } from "@/graphql/stream";
import type { Stream } from "@/helpers/stream";

const useGetSingleStreamDataFromSubgraph = (streamId: number, chainId: number): Stream => {
    const { address, isConnected } = useAccount()
    const [ streamInfo, setStreamInfo ] = useState<Stream>();

    const getStream = useCallback(async (): Promise<void> => {
        if (!chainId || !address || !streamId || !isConnected) {
          return;
        }
    
        const streamData = await getStreamInfo(chainId, streamId);
        setStreamInfo(streamData);
      }, [chainId, address, streamId, isConnected]);

    useEffect(() => {
        void getStream();
      }, [getStream]);
    
    return streamInfo!;
}

export default useGetSingleStreamDataFromSubgraph;