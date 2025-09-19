import BASE_LOGO from "@/assets/images/logo/chains/base.png"
import CELO_LOGO from "@/assets/images/logo/chains/celo.png"
import LINEA_LOGO from "@/assets/images/logo/chains/linea.png"
import POLYGON_LOGO from "@/assets/images/logo/chains/polygon.png"
import ARBITRUM_LOGO from "@/assets/images/logo/chains/arbitrum.png"
import BSC_LOGO from "@/assets/images/logo/chains/bsc.png"

export const ARBITRUM_MAINNET_ID: number = 42161;
export const AVALANCHE_MAINNET_ID: number = 43114;
export const BSC_MAINNET_ID: number = 56;
export const ETHEREUM_MAINNET_ID: number = 1;
export const GOERLI_ID: number = 5;
export const OPTIMISM_MAINNET_ID = 10;
export const POLYGON_MAINNET_ID: number = 137;
export const LINEA_MAINNET_ID: number = 59144;
export const LINEA_TESTNET_ID: number = 59140;
export const KAVA_MAINNET_ID: number = 2222;
export const KAVA_TESTNET_ID: number = 2221;
export const CELO_MAINNET_ID: number = 42220;
export const BASE_MAINNET_CHAIN_ID: number = 8453;

export interface ChainProps{
     id: number;
     name: string;
     logoUri?: string,
     isActive: boolean;
     alias?: string;
     coingeckoPlatformName?: string;
     blockExplorerUrl?: string;
     isBatchStreamCompatible?: boolean;
}

export const SUPPORTED_CHAINS: ChainProps[] = [
    {
        id: CELO_MAINNET_ID,
        name: 'Celo',
        isActive: true,
        logoUri: CELO_LOGO.src,
        alias: 'celo',
        coingeckoPlatformName: 'celo',
        blockExplorerUrl: "https://celoscan.io",
        isBatchStreamCompatible: false 
    },
    {
        id: LINEA_MAINNET_ID,
        name: "Linea",
        isActive: true,
        logoUri: LINEA_LOGO.src,
        alias: 'linea',
        coingeckoPlatformName: 'linea',
        blockExplorerUrl: "https://lineascan.build",
        isBatchStreamCompatible: true
    },
    {
        id: POLYGON_MAINNET_ID,
        name: "Polygon",
        isActive: true,
        logoUri: POLYGON_LOGO.src,
        alias: 'polygon',
        coingeckoPlatformName: 'polygon-pos',
        blockExplorerUrl: "http://polygonscan.com",
        isBatchStreamCompatible: false
    },
    {
        id: BSC_MAINNET_ID,
        name: 'BSC',
        isActive: true,
        logoUri: BSC_LOGO.src,
        alias: 'bsc',
        coingeckoPlatformName: 'binance-smart-chain',
        blockExplorerUrl: "https://bscscan.com",
        isBatchStreamCompatible: false
    },
    {
        id: BASE_MAINNET_CHAIN_ID,
        name: "Base",
        isActive: false,
        logoUri: BASE_LOGO.src,
        alias: 'base',
        coingeckoPlatformName: 'base',
        blockExplorerUrl: "http://basescan.org",
        isBatchStreamCompatible: false
    },
    {
        id: ARBITRUM_MAINNET_ID,
        name: "Arbitrum",
        isActive: false,
        logoUri: ARBITRUM_LOGO.src,
        alias: "arbitrum",
        coingeckoPlatformName: 'arbitrum-one',
        blockExplorerUrl: "https://arbiscan.io",
        isBatchStreamCompatible: false
    }
]