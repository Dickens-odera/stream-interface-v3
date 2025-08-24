"use client"

import { Button } from "@/components/ui/button";
import { Square } from "lucide-react"
import { 
  useChainId, 
  useReadContract, 
  useWriteContract, 
  useWaitForTransactionReceipt,
  useAccount,
  useEnsAddress,
  useEnsName,
  type BaseError
} from "wagmi";
import {BaseError as WagmiError} from "wagmi";

interface CancelStreamProps{
    disabled: boolean;

}

export function CancelStream({disabled}: CancelStreamProps){
    const { 
        data: cancelStreamTxHash,
        error: cancelStreamTxError,
        isPending: cancelStreamTxPending, 
        isError: cancelStreamHasError,
        isSuccess: cancelStreamSuccess,
        writeContractAsync: submitCancelStreamTxAsync
        } = useWriteContract()

    const {
        data: cancelStreamWaitData,
        error: cancelStreamWaitError,
        isError: cancelStreamWaitHasError,
        isSuccess: cancelStreamWaitItDone,
        isPending: cancelStreamWaitIsPending,
        isLoading: cancelStreamWaitIsLoading,
        status: cancelStreamWaitStatus,
        failureReason: cancelStreamWaitFailureReason
    } = useWaitForTransactionReceipt({
        hash: cancelStreamTxHash,
    });

    const handleCancelStreamTx = async() =>{

    }

    return (
        <Button 
            variant="destructive" 
            disabled={disabled}
            onClick={handleCancelStreamTx}
        >
            <Square className="w-4 h-4 mr-2" />
                Cancel Stream
        </Button>
    )
}