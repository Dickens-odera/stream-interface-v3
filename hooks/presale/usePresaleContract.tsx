import { useEffect, useState } from "react"

import { AJP_PRESALE_LINEA_CONTRACT_ADDRESS } from "@/helpers/addresses"
import presale_contract_abi from "@/lib/constants/abis/presale/presale_contract_abi"

export const usePresaleContract = () =>{
    const [presaleContract, setPresaleContract] = useState<string>("")
    const [presaleContractABI, setPresaleContractABI] = useState<any>("")

    useEffect(() =>{
        setPresaleContract(AJP_PRESALE_LINEA_CONTRACT_ADDRESS);
        setPresaleContractABI(presale_contract_abi);
    },[])
    
    return [presaleContract, presaleContractABI];
}

