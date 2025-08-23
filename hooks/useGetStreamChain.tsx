
import { ChainProps, SUPPORTED_CHAINS } from "@/lib/constants/chains"

export const useGetStreamChain = (chainId: number): ChainProps|undefined =>{
    const chain = SUPPORTED_CHAINS.find((chain) => chain.id == chainId);
    
    return chain;
}