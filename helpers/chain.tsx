import { LINEA_MAINNET_ID, LINEA_TESTNET_ID } from "./tokens"

export function getBlockExplorer(chain: any){
    let explorer;
    if(chain?.id == LINEA_TESTNET_ID){
        explorer = "https://sepolia.lineascan.build/"
    }
    else if(chain?.id == LINEA_MAINNET_ID){
        explorer = "https://lineascan.build/"
    }else{
        explorer = chain?.blockExplorers?.etherscan.url
    }
    return explorer
}