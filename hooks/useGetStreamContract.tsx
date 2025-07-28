import { useMemo } from "react";
import type { Contract } from "@ethersproject/contracts";
import { AddressZero } from "@ethersproject/constants";
import { useContract, useActiveStreamContract}  from './useActiveStreamContract';
import { useChainId } from "wagmi";

export default function useGetStreamContract(): Contract {
    const chainId  = useChainId()
    const [activeStreamContract, activeStreamContractAbi ] = useActiveStreamContract()

    const activeAjiraPayStreamContract = useMemo(() => {
        if (!chainId) {
          return AddressZero;
        }
        return activeStreamContract;
      }, [activeStreamContract, chainId]);

    return useContract(true, activeStreamContractAbi, activeAjiraPayStreamContract);
}