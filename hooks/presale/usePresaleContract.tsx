import { useEffect, useState } from "react"

import { 
    AJP_PRESALE_LINEA_CONTRACT_ADDRESS, 
    AJP_V2_PRESALE_LINEA_CONTRACT_ADDRESS,
    AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS 
} from "@/helpers/addresses"
import presale_contract_abi from "@/lib/constants/abis/presale/presale_contract_abi"
import presale_contract_abi_v2 from "@/lib/constants/abis/presale/v2/presale_v2_contract_abi"
import presale_contract_abi_v3 from "@/lib/constants/abis/presale/v3/presale_v3_contract_abi"

export const usePresaleContract = () =>{
    const [presaleContract, setPresaleContract] = useState<string>("")
    const [presaleContractABI, setPresaleContractABI] = useState<any>("")

    useEffect(() =>{
        setPresaleContract(AJP_PRESALE_LINEA_V3_CONTRACT_ADDRESS);
        setPresaleContractABI(presale_contract_abi_v3);
    },[])
    
    return [presaleContract, presaleContractABI];
}

