import { ChainProps, SUPPORTED_CHAINS } from "@/lib/constants/chains"
import { useState } from "react";

export const useGetStreamChain = (chainId: number): ChainProps|undefined =>{
    const [streamChain, setStreamChain] = useState<ChainProps|undefined>(undefined)
    const chain = SUPPORTED_CHAINS.find((chain) => chain.id == chainId);
    
    setStreamChain(chain);

    return streamChain;
}