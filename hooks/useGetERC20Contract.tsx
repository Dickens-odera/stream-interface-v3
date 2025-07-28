import { useMemo } from "react";
import type { Contract } from "@ethersproject/contracts";
import { AddressZero } from "@ethersproject/constants";
import { useContract, useActiveStreamContract}  from './useActiveStreamContract';
import { useChainId } from "wagmi";
import erc20 from "@/lib/constants/abis/erc20";

export default function useGetERC20Contract(): Contract {
    const chainId = useChainId()
    const [activeStreamContract, activeStreamContractAbi ] = useActiveStreamContract()

    const activeAjiraPayStreamContract = useMemo(() => {
        if (!chainId) {
          return AddressZero;
        }
        return activeStreamContract;
      }, [activeStreamContract, chainId]);

    return useContract(true, erc20, activeAjiraPayStreamContract);
}