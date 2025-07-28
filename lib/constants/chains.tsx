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
     isActive: boolean
}

export const SUPPORTED_CHAINS: ChainProps[] = [
    {
        id: CELO_MAINNET_ID,
        name: 'Celo',
        isActive: true 
    },
    {
        id: LINEA_MAINNET_ID,
        name: "Linea",
        isActive: true
    },
    {
        id: POLYGON_MAINNET_ID,
        name: "Polygon",
        isActive: true
    },
    {
        id: BSC_MAINNET_ID,
        name: 'Binance Smart Chain',
        isActive: true
    },
    {
        id: BASE_MAINNET_CHAIN_ID,
        name: "Base",
        isActive: true
    },
    {
        id: ARBITRUM_MAINNET_ID,
        name: "Arbitrum One",
        isActive: true
    }
]