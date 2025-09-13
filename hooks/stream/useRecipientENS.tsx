import { useMemo, useCallback } from "react"
import { isAddress } from "ethers";
import { useEnsAddress} from "wagmi";
import { normalize } from 'viem/ens'
import { BatchRecipient } from "@/helpers/stream"

export const useRecipientENS = (recipient: BatchRecipient, selectedChainId: number) => {
  const isENSName = useMemo(() => {
    return recipient.address.endsWith('.eth') && recipient.address.length > 4;
  }, [recipient.address]);
  
  const isValidAddress = useMemo(() => {
    return isAddress(recipient.address);
  }, [recipient.address]);
  
  const {
    data: ensResolvedAddress,
    error: ensError,
    isLoading: ensLoading,
    isSuccess: ensResolved
  } = useEnsAddress({
    name: isENSName ? normalize(recipient.address) : undefined,
    chainId: selectedChainId,
    query: {
      enabled: isENSName && recipient.address.trim() !== '',
    }
  });

  const getFinalRecipientAddress = useCallback(() => {
    if (isENSName && ensResolvedAddress) {
      return ensResolvedAddress;
    }
    if (isValidAddress) {
      return recipient.address;
    }
    return "";
  }, [isENSName, ensResolvedAddress, isValidAddress, recipient.address]);

  return {
    isENSName,
    isValidAddress,
    ensResolvedAddress,
    ensError,
    ensLoading,
    ensResolved,
    getFinalRecipientAddress
  };
};