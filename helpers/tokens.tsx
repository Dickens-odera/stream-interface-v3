import sortBy from "lodash.sortby";
import ajira_pay_finance_logo from '@/assets/images/ajira_pay_finance_logo.jpg'
import usdc_logo from '@/assets/images/usdc_transparent.png'
import usdt_logo from '@/assets/images/usdt_transparent.png'
import kava_logo from '@/assets/images/kava_main_logo.png'
import vara_token_logo from '@/assets/images/vara_token_logo_png.svg'
import multiEth from '@/assets/images/multiETH.png'
import axlUSDT from '@/assets/images/axlUSDT.png'
import axlWBTC from '@/assets/images/axlWBTC.png'
import axlWETH from '@/assets/images/axlWETH.png'
import axlUSDC from '@/assets/images/axlUSDC.png'
import BNB from '@/assets/images/BNB.png'
import MARE_Logo from '@/assets/images/MARE.png'
import multiWBTC from '@/assets/images/multiWBTC.png'
import multiUSDT from '@/assets/images/multiUSDT.png'
import multiDAI from '@/assets/images/multiDAI.png'
import axlATOM from '@/assets/images/axlATOM.png'
import USX from '@/assets/images/USX.png'
import TAROT from '@/assets/images/TAROT_Logo.png'
import YFX_LOGO from '@/assets/images/YFX_Logo.png'
import GMD_LOGO from '@/assets/images/GMD_LOGO.png'
import acsVara from '@/assets/images/acsVARA.png'
import Champ_Logo from '@/assets/images/CHAM.png'
import LION_Logo from '@/assets/images/LION.png'
import MIM_LOGO from '@/assets/images/mim_token_logo.webp'
import PINKAV_LOGO from '@/assets/images/PINKAV_LOGO.png'
import ATOM_LOGO from '@/assets/images/ATOM.png'
import CELO_LOGO from '@/assets/images/celo-logo.png'
import cUSD_LOGO from '@/assets/images/cUSD.png'
import cEUR_LOGO from '@/assets/images/cEUR v3.png'
import Polygon_Matic_Logo from '@/assets/images/logo/polygon-matic-logo.png'
import Uniswap_Logo from '@/assets/images/logo/uniswap-uni-logo.png'
import AVAX_LOGO from '@/assets/images/logo/avalanche-avax-logo.png'
import WETH_LOGO from '@/assets/images/logo/wETH_desktop.svg'
import SHIBA_INU_LOGO from '@/assets/images/shiba-inu-shib-logo.png'
import LIDO_DAO_TOKEN from '@/assets/images/lido-dao-ldo-logo.png'
import GRAPH_TOKEN_LOGO from '@/assets/images/the-graph-grt-logo.png'
import DECENTRALAND_MANA_TOKEN_LOGO from '@/assets/images/decentraland-mana-logo.png'
import FRAX_TOKEN_LOGO from "@/assets/images/frax-frax-logo.png"
import _1INCH_TOKEN_LOGO from '@/assets/images/1inch-1inch-logo.png'
import BAT_TOKEN_LOGO from '@/assets/images/basic-attention-token-bat-logo.png'
import OCEAN_TOKEN_LOGO from '@/assets/images/ocean-protocol-ocean-logo.png'
import WAGMI_LOGO from '@/assets/images/WAGMI.png'
import MENDI_TOKEN_LOGO from '@/assets/images/MENDI.png'
import STG_TOKEN_LOGO from '@/assets/images/Stargate_Token.png'
import LYNEX_TOKEN_LOGO from '@/assets/images/lynx_token_logo.png'
import BRN_METAVERSE_LOGO from '@/assets/images/logo/brn-logo.png'
import CELO_KENYAN_SHILLING_LOGO from '@/assets/images/cKES-logo.svg'
import REX_LOGO from "@/assets/images/REX.png"
import REX_33_LOGO from "@/assets/images/REX33_TOKEN_LOGO.png"
import xREX_LOGO from "@/assets/images/xREX_Token_Logo.png"
import Foxy_Token_Logo from "@/assets/images/FOXY_MAIN_LOGO.jpg"
import Croak_Token_Logo from "@/assets/images/CROAK_MAIN_LOGO.png"
import Zerolend_Token_Logo from "@/assets/images/Zerolend_Logo.png"
import BankOfLinea_Token_Logo from "@/assets/images/Bank_Of_Linea_Token_Logo.jpg"
import LPUSS_LOGO from "@/assets/images/LPUSS_LOGO.png"
import ROQUE_LOGO from "@/assets/images/ROGUE_TOKEN_LOGO.png"
import BEAVER_TOKEN_LOGO from "@/assets/images/BEAVER_TOKEN_LOGO.png"
import Astera_USD_TOKEN_LOGO from "@/assets/images/asUSD_LOGO.png"
import wstETH_LOGO from "@/assets/images/wstETH_LOGO.png"
import frxETH_LOGO from "@/assets/images/frxETH_Token_Logo.png"
import frxUSD_LOGO from "@/assets/images/frxUSD_Token_Logo.png"
import weETH_LOGO from "@/assets/images/weETH_Token_Logo.png"
import wrsETH_LOGO from "@/assets/images/wrsETH_Token_Logo.png"
import renzoStakedETH_LOGO from "@/assets/images/Renzo_Staked_ETH_Logo.png"
import IBEX_Token_Logo from "@/assets/images/IBEX_Token_Logo.png"
import ELITE_Token_Logo from "@/assets/images/ELITE_Token_Logo.png"
import LINDA_Token_Logo from "@/assets/images/LINDA_Linea_Token_Logo.png"
import CatWifCap_Meme_Token_Logo from "@/assets/images/CatWifCap_Meme_Token_Logo.png"
import LINEA_Token_Logo from "@/assets/images/LINEA_Token_Logo.png"
import MetamaskUSDTokenLogo from "@/assets/images/metamaskUSDLogo.png"
import MOTH_Token_Logo from "@/assets/images/MOTH_Token_Logo.png"
import MOTH_V2_Token_Logo from "@/assets/images/MOTH_LOGO_Linea.jpg"

import type { IncomingStreamData, TokenInfoData } from '@/graphql/stream'
import type { StreamApiData } from '@/helpers/stream'

import { BigNumber } from "@ethersproject/bignumber";

export const ARBITRUM_MAINNET_ID: number = 42161;
export const AVALANCHE_MAINNET_ID: number = 43114;
export const BSC_MAINNET_ID: number = 56;
export const BSC_TESTNET_ID: number = 97;
export const ETHEREUM_MAINNET_ID: number = 1;
export const GOERLI_ID: number = 5;
export const OPTIMISM_MAINNET_ID = 10;
export const POLYGON_MAINNET_ID: number = 137;
export const KAVA_MAINNET_ID: number = 2222;
export const KAVA_TESTNET_ID: number = 2221;
export const CELO_MAINNET_ID: number = 42220;
export const LINEA_MAINNET_ID: number = 59144;
export const LINEA_TESTNET_ID: number = 59140;
export const BASE_MAINNET_CHAIN_ID: number = 8453;

export const DEFAULT_TOKEN_DECIMALS: number = 18;

export const AJIRA_PAY_FINANCE_TOKEN = "0x9DBC0Ad09184226313FbDe094E7c3DD75c94f997"
export const MAIN_AJIRA_PAY_FINANCE_TOKEN_ON_LINEA_MAINNET = "0x7324A70d1A70Cf0E9dAb2ea8335Ced1EC100bcF3"

export type TokenItem = {
    value: string;
    decimals: number;
    id: string;
    image: string; // the token logo
    text: string; // the symbol
  };

export type AjiraPayChainId = 
  | typeof ARBITRUM_MAINNET_ID
  | typeof AVALANCHE_MAINNET_ID
  | typeof BSC_MAINNET_ID
  | typeof ETHEREUM_MAINNET_ID
  | typeof GOERLI_ID
  | typeof OPTIMISM_MAINNET_ID
  | typeof POLYGON_MAINNET_ID
  | typeof KAVA_MAINNET_ID
  | typeof KAVA_TESTNET_ID
  | typeof CELO_MAINNET_ID
  | typeof BSC_TESTNET_ID
  | typeof LINEA_MAINNET_ID
  | typeof LINEA_TESTNET_ID
  | typeof BASE_MAINNET_CHAIN_ID

type TokenMap = { [key in AjiraPayChainId]: TokenItem[] };

// It's okay to leave the "image" property empty at this step
const TOKENS: TokenMap = {
  [BASE_MAINNET_CHAIN_ID]:[
    { value: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", decimals: 6, image: "", id: "USDC", text:"USDC"},
    { value: "0x0555E30da8f98308EdB960aa94C0Db47230d2B9c", decimals: 8, image: "", id: "WBTC", text:"WBTC"},
    { value: "0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf", decimals: 8, image: "", id: "cbBTC", text:"cbBTC"},
    { value: "0x63706e401c06ac8513145b7687A14804d17f814b", decimals: 18, image: "", id: "AAVE", text:"AAVE"},
  ],
  [ARBITRUM_MAINNET_ID]: [
    //{ value: AJIRA_PAY_FINANCE_TOKEN, decimals: 18, image: "", id: "AJP", text: "AJP"},
    { value: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0xf97f4df75117a78c1A5a0DBb814Af92458539FB4", decimals: 18, image: "", id: "LINK", text: "LINK"},
    {
      value: "0x3F56e0c36d275367b8C502090EDF38289b3dEa0d",
      decimals: 18,
      image: "",
      id: "MAI",
      text: "MAI"
    },
    { value: "0x51318B7D00db7ACc4026C88c3952B66278B6A67F", decimals: 18, image: "", id: "PLS", text: "PLS" },
    { value: "0xb9c8f0d3254007ee4b98970b94544e473cd610ec", decimals: 18, image: "", id: "QI", text: "QI" },
    { value: "0x0C4681e6C0235179ec3D4F4fc4DF3d14FDD96017", decimals: 18, image: "", id: "RDNT", text: "RDNT" },
    { value: "0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8", decimals: 6, image: "", id: "USDC", text: "USDC" },
    { value: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", decimals: 6, image: "", id: "USDT", text: "USDT"},
    { value: "0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f", decimals: 8, image: "", id: "WBTC", text: "WBTC" },
    { value: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", decimals: 18, image: "", id: "WETH", text: "WETH"},
  ],
  [LINEA_TESTNET_ID]: [
    { value: "0xf56dc6695cF1f5c364eDEbC7Dc7077ac9B586068", decimals: 6, image: "", id: "USDC", text: "USDC"},
    { value: "0x1990BC6dfe2ef605Bfc08f5A23564dB75642Ad73", decimals: 6, image: "", id: "USDT", text: "USDT"},
    { value: "0x2C1b868d6596a18e32E61B901E4060C872647b6C", decimals: 18, image: "", id: "WETH", text: "WETH"}
  ],
  [LINEA_MAINNET_ID]: [
    //Etherex Linea token repository -> https://etherex-api-production.up.railway.app/tokens
    //TODO Fetch additional Linea tokens here -> https://raw.githubusercontent.com/RamsesExchange/ramses-assets/refs/heads/main/blockchains/linea/tokenlist.json
    { value: "0xe4eEB461Ad1e4ef8b8EF71a33694CCD84Af051C4", decimals: 18, image: "", id: "REX33", text: "REX33"},
    { value: "0xEfD81eeC32B9A8222D1842ec3d99c7532C31e348", decimals: 18, image: "", id: "REX", text: "REX"},
    { value: "0xc93b315971a4f260875103f5da84cb1e30f366cc", decimals: 18, image: "", id: "xREX", text: "xREX"},
    { value: "0xA219439258ca9da29E9Cc4cE5596924745e12B93", decimals: 6, image: "", id: "USDT", text: "USDT"},
    { value: "0x176211869cA2b568f2A7D4EE941E073a821EE1ff", decimals: 6, image: "", id: "USDC", text: "USDC"},
    { value: "0x5B16228B94b68C7cE33AF2ACc5663eBdE4dCFA2d", decimals: 18, image: "", id: "LINK", text: "LINK"},
    { value: "0x3aAB2285ddcDdaD8edf438C1bAB47e1a9D05a9b4", decimals: 8, image: "", id: "WBTC", text: "WBTC"},
    { value: "0x4AF15ec2A0BD43Db75dd04E62FAA3B8EF36b00d5", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0x636B22bC471c955A8DB60f28D4795066a8201fa3", decimals: 18, image: "", id: "UNI", text: "UNI"},
    { value: "0xa500000000e482752f032ea387390b6025a2377b", decimals: 18, image: "", id: "asUSD", text: "asUSD"},
    { value: "0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f", decimals: 18, image: "", id: "WETH", text: "WETH"},
    { value: "0x7d43AABC515C356145049227CeE54B608342c0ad", decimals: 18, image: "", id: "BUSD", text: "BUSD"},
    { value: "0xDD3B8084AF79B9BaE3D1b668c0De08CCC2C9429A", decimals: 18, image: "", id: "MIM", text: "MIM"},
    { value: "0x265B25e22bcd7f10a5bD6E6410F10537Cc7567e8", decimals: 18, image: "", id: "MATIC", text: "MATIC"},
    { value: "0x5471ea8f739dd37E9B81Be9c5c77754D8AA953E4", decimals: 18, image: "", id: "AVAX", text: "AVAX"},
    { value: "0xf5C6825015280CdfD0b56903F9F8B5A2233476F5", decimals: 18, image: "", id: "BNB", text: "BNB"},
    { value: "0x43E8809ea748EFf3204ee01F08872F063e44065f", decimals: 18, image: "", id: "MENDI", text: "MENDI"},
    { value: "0x808d7c71ad2ba3FA531b068a2417C63106BC0949", decimals: 18, image: "", id: "STG", text: "STG"},
    { value: "0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af", decimals: 18, image: "", id: "LYNX", text: "LYNX"},
    { value: "0x5fbdf89403270a1846f5ae7d113a989f850d1566", decimals: 18, image: "", id: "FOXY", text: "FOXY"},
    { value: "0xaCb54d07cA167934F57F829BeE2cC665e1A5ebEF", decimals: 18, image: "", id: "CROAK", text: "CROAK"},
    { value: "0x78354f8DcCB269a615A7e0a24f9B0718FDC3C7A7", decimals: 18, image: "", id: "ZERO", text: "ZERO"},
    { value: "0xb171EF5cD8d320D52F257924A0E0d41E6f5c40D9", decimals: 18, image: "", id: "BOL", text: "BOL"},
    { value: "0x880A3Ae90f989030708A529ABd841589053c1dC2", decimals: 18, image: "", id: "BEAVER", text: "BEAVER"},
    { value: "0x81BE2aCB2e9291dB6400f9f6a4D0f35f24de2E77", decimals: 18, image: "", id: "LPUSS", text: "LPUSS"},
    { value: "0x38a67021bbe639cab6120c553719b5cfa60f3f18", decimals: 18, image: "", id: "ROGUE", text: "ROGUE"},
    { value: "0xb1afd04774c02ae84692619448b08ba79f19b1ff", decimals: 18, image: "", id: "frxETH", text: "frxETH"},
    { value: "0xb5bedd42000b71fdde22d3ee8a79bd49a568fc8f", decimals: 18, image: "", id: "wstETH", text: "wstETH"},
    { value: "0xc7346783f5e645aa998b106ef9e7f499528673d8", decimals: 18, image: "", id: "frxUSD", text: "frxUSD"},
    { value: "0x1bf74c010e6320bab11e2e5a532b5ac15e0b8aa6", decimals: 18, image: "", id: "weETH", text: "weETH"},
    { value: "0xd2671165570f41bbb3b0097893300b6eb6101e6c", decimals: 18, image: "", id: "wrsETH", text: "wrsETH"},
    { value: "0x2416092f143378750bb29b79ed961ab195cceea5", decimals: 18, image: "", id: "ezETH", text: "ezETH"},
    { value: "0xcf0f95e34f25d1bb3d9cad3cbb2eb40dab7c3841", decimals: 18, image: "", id: "IBEX", text: "IBEX"},
    { value: "0x30c8cf6b46aa4df3f9fbc2857aca92f10a6cad7f", decimals: 18, image: "", id: "ELITE", text: "ELITE"},
    { value: "0x82cc61354d78b846016b559e3ccd766fa7e793d5", decimals: 18, image: "", id: "LINDA", text: "LINDA"},
    { value: "0x092b9e25a7d143c83d44c27194f5cee7c1150f22", decimals: 18, image: "", id: "CatWifCap", text: "CWC"},
    { value: "0x1789e0043623282D5DCc7F213d703C6D8BAfBB04", decimals: 18, image: "", id: "LINEA", text:"LINEA"},
    // { value: "0xd3003060e18a7afc318f050255291078e9cf76b3", decimals: 18, image: "", id: "MOTH", text:"MOTH" },
    { value: "0xaca92e438df0b2401ff60da7e4337b687a2435da", decimals: 6, image: "", id:" mUSD", text: "mUSD"},
  ],
  [AVALANCHE_MAINNET_ID]: [
    { value: "0x9366d30FeBA284E62900f6295BC28c9906f33172", decimals: 6, image: "", id: "BioFi", text: "BioFi" },
    { value: "0x80B010450fDAf6a3f8dF033Ee296E92751D603B3", decimals: 18, image: "", id: "JADE", text: "JADE"},
    {
      value: "0x5c49b268c9841aff1cc3b0a418ff5c3442ee3f3b",
      decimals: 18,
      image: "",
      id: "MAI",
      text: "MAI"
    },
    { value: "0xA56F9A54880afBc30CF29bB66d2D9ADCdcaEaDD6", decimals: 18, image: "", id: "QI", text: "QI" },
    {
      value: "0x416494bD4FbEe227313b76a07A1e859928D7bA47",
      decimals: 18,
      image: "",
      id: "USDCe-TIC-SLP.e",
      text: "USDCe-TIC-SLP.e",
    },
  ],
  [BSC_TESTNET_ID]: [
    { value: "0xccba190a3DA43289490237443724db5ABE73eE23", decimals: 6, image: "", id: "USDT", text: "USDT" },
    // { value: "", decimals: 18, image: "", id: "AJP", text: "AJP" },
  ],
  [BSC_MAINNET_ID]: [
    { value: "0x111111111117dC0aa78b770fA6A738034120C302", decimals: 18, image: "", id: "1INCH", text: "1INCH" },
    { value: "0xB0B195aEFA3650A6908f15CdaC7D92F8a5791B0B", decimals: 18, image: "", id: "BOB", text: "BOB" },
    { value: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56", decimals: 18, image: "", id: "BUSD", text: "BUSD" },
    { value: "0xe20b9e246db5a0d21bf9209e4858bc9a3ff7a034", decimals: 18, image: "", id: "bWBAN", text: "bWBAN" },
    { value: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", decimals: 18, image: "", id: "CAKE", text: "CAKE" },
    { value: "0x52CE071Bd9b1C4B00A0b92D298c512478CaD67e8", decimals: 18, image: "", id: "COMP", text: "COMP"},
    { value: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", decimals: 18, image: "", id: "ETH", text: "ETH"},
    { value: "0x1935C03bB7DbC3623bD992CE599bC26bD30A43EB", decimals: 18, image: "", id: "FS", text: "FS"},
    {
      value: "0x4FA7163E153419E0E1064e418dd7A99314Ed27b6",
      decimals: 18,
      image: "",
      id: "HOTCROSS",
      text: "HOTCROSS"
    },
    { value: "0x7ad7242A99F21aa543F9650A56D141C57e4F6081", decimals: 18, image: "", id: "JADE", text: "JADE" },
    { value: "0x5f0Da599BB2ccCfcf6Fdfd7D81743B6020864350", decimals: 18, image: "", id: "MKR", text: "MKR"},
    { value: "0xb7F8Cd00C5A06c0537E2aBfF0b58033d02e5E094", decimals: 18, image: "", id: "PAX", text: "PAX" },
    { value: "0x595c8481c48894771CE8FaDE54ac6Bf59093F9E8", decimals: 18, image: "", id: "POLK", text: "POLK" },
    { value: "0xe2a59D5E33c6540E18aAA46BF98917aC3158Db0D", decimals: 18, image: "", id: "UFI", text: "UFI" },
    { value: "0xBf5140A22578168FD562DCcF235E5D43A02ce9B1", decimals: 18, image: "", id: "UNI", text: "UNI" },
    { value: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", decimals: 18, image: "", id: "USDC", text: "USDC" },
    { value: "0xb3c11196A4f3b1da7c23d9FB0A3dDE9c6340934F", decimals: 18, image: "", id: "USDP", text: "USDP"},
    { value: "0x55d398326f99059fF775485246999027B3197955", decimals: 18, image: "", id: "USDT", text: "USDT" },
    { value: "0x23396cF899Ca06c4472205fC903bDB4de249D6fC", decimals: 18, image: "", id: "UST", text: "UST" },
    { value: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", decimals: 18, image: "", id: "WBNB", text: "WBNB" },
    { value: "0x88f1A5ae2A3BF98AEAF342D26B30a79438c9142e", decimals: 18, image: "", id: "YFI", text: "YFI"},
    {
      value: "0x3F56e0c36d275367b8C502090EDF38289b3dEa0d",
      decimals: 18,
      image: "",
      id: "MAI",
      text: "MAI"
    },
    {
      value: "0x926ecC7687fCFB296E97a2b4501F41A6f5F8C214", decimals: 18, image: "", id: "BRN", text: "BRN"
    }
  ],
  [ETHEREUM_MAINNET_ID]: [
    { value: "0x3301Ee63Fb29F863f2333Bd4466acb46CD8323E6", decimals: 18, image: "", id: "AKITA", text: "AKITA" },
    { value: "0x6C16119B20fa52600230F074b349dA3cb861a7e3", decimals: 18, image: "", id: "ALK", text: "ALK" },
    { value: "0xdBdb4d16EdA451D0503b854CF79D55697F90c8DF", decimals: 18, image: "", id: "ALCX", text: "ALCX"},
    { value: "0xa117000000f279D81A1D3cc75430fAA017FA5A2e", decimals: 18, image: "", id: "ANT", text: "ANT"},
    { value: "0xAaAAAA20D9E0e2461697782ef11675f668207961", decimals: 18, image: "", id: "AURORA", text: "AURORA" },
    { value: "0x1321f1f1aa541A56C31682c57b80ECfCCd9bB288", decimals: 18, image: "", id: "ARCX", text: "ARCX"},
    { value: "0xba100000625a3754423978a60c9317c58a424e3D", decimals: 18, image: "", id: "BAL", text: "BAL"},
    { value: "0x24A6A37576377F63f194Caa5F518a60f45b42921", decimals: 18, image: "", id: "BANK-1", text: "BANK"},
    { value: "0x2d94AA3e47d9D5024503Ca8491fcE9A2fB4DA198", decimals: 18, image: "", id: "BANK-2", text: "BANK" },
    { value: "0xB0B195aEFA3650A6908f15CdaC7D92F8a5791B0B", decimals: 18, image: "", id: "BOB", text: "BOB"},
    {
      value: "0x9E3c6575f674BdeE85731d23259971Aa6ddA7b9b",
      decimals: 18,
      image: "",
      id: "BREWSKI",
      text: "BREWSKI"
    },
    { value: "0x4E672e34B6db16dD5307a6bFD4f343998Aac55E1", decimals: 18, image: "", id: "BTP", text: "BTP"},
    { value: "0x56d811088235F11C8920698a204A5010a788f4b3", decimals: 18, image: "", id: "BZRX", text: "BZRX" },
    { value: "0x08ba718F288c3b12B01146816bef9FA03cC635bc", decimals: 18, image: "", id: "CENT", text: "CENT"},
    { value: "0x06AF07097C9Eeb7fD685c692751D5C66dB49c215", decimals: 18, image: "", id: "CHAI", text: "CHAI"},
    { value: "0xA01199c61841Fce3b3daFB83FeFC1899715c8756", decimals: 18, image: "", id: "CIRUS", text: "CIRUS"},
    { value: "0xC926F9a6521879D30696101F2e1A8cf5da91818B", decimals: 18, image: "", id: "COLL", text: "COLL"},
    { value: "0xfFffFffF2ba8F66D4e51811C5190992176930278", decimals: 18, image: "", id: "COMBO", text: "COMBO"},
    { value: "0xaa61D5dec73971CD4a026ef2820bB87b4a4Ed8d6", decimals: 18, image: "", id: "CRE8R", text: "CRE8R" },
    { value: "0x38e4adB44ef08F22F5B5b76A8f0c2d0dCbE7DcA1", decimals: 18, image: "", id: "CVP", text: "CVP" },
    { value: "0xd55236D48606c295adEbF129dAD04Fc74BFaA708", decimals: 18, image: "", id: "CW", text: "CW" },
    { value: "0xE74dC43867E0cbEB208F1a012fc60DcBbF0E3044", decimals: 18, image: "", id: "CWAP", text: "CWAP"},
    { value: "0x43D4A3cd90ddD2F8f4f693170C9c8098163502ad", decimals: 18, image: "", id: "D2D", text: "D2D"},
    { value: "0x6B175474E89094C44Da98b954EedeAC495271d0F", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0xca1207647Ff814039530D7d35df0e1Dd2e91Fa84", decimals: 18, image: "", id: "DHT", text: "DHT" },
    { value: "0x0AbdAce70D3790235af448C88547603b945604ea", decimals: 18, image: "", id: "DNT", text: "DNT"},
    { value: "0xBAac2B4491727D78D2b78815144570b9f2Fe8899", decimals: 18, image: "", id: "DOG", text: "DOG"},
    { value: "0xad32A8e6220741182940c5aBF610bDE99E737b2D", decimals: 18, image: "", id: "DOUGH", text: "DOUGH"},
    { value: "0x605D26FBd5be761089281d5cec2Ce86eeA667109", decimals: 18, image: "", id: "DSU", text: "DSU" },
    { value: "0x92915c346287DdFbcEc8f86c8EB52280eD05b3A3", decimals: 18, image: "", id: "EEFI", text: "EEFI" },
    { value: "0x5c6D51ecBA4D8E4F20373e3ce96a62342B125D6d", decimals: 18, image: "", id: "ELFI", text: "ELFI"},
    { value: "0xC18360217D8F7Ab5e7c516566761Ea12Ce7F9D72", decimals: 18, image: "", id: "ENS", text: "ENS"},
    { value: "0x59E9261255644c411AfDd00bD89162d09D862e38", decimals: 18, image: "", id: "ETHA", text: "ETHA"},
    { value: "0xa0246c9032bC3A600820415aE600c6388619A14D", decimals: 18, image: "", id: "FARM", text: "FARM"},
    { value: "0xb05097849BCA421A3f51B249BA6CCa4aF4b97cb9", decimals: 18, image: "", id: "FLOAT", text: "FLOAT"},
    { value: "0x6243d8CEA23066d098a15582d81a598b4e8391F4", decimals: 18, image: "", id: "FLX-1", text: "FLX"},
    { value: "0x3Ea8ea4237344C9931214796d9417Af1A1180770", decimals: 18, image: "", id: "FLX-2", text: "FLX"},
    { value: "0xc770EEfAd204B5180dF6a14Ee197D99d808ee52d", decimals: 18, image: "", id: "FOX", text: "FOX"},
    { value: "0x1f81f8f262714cc932141c7C79495B481eF27258", decimals: 18, image: "", id: "FRAK", text: "FRAK"},
    { value: "0x6307b25a665efc992ec1c1bc403c38f3ddd7c661", decimals: 4, image: "", id: "GCR", text: "GCR"},
    { value: "0xDe30da39c46104798bB5aA3fe8B9e0e1F348163F", decimals: 18, image: "", id: "GTC", text: "GTC"},
    {
      value: "0x4297394c20800E8a38A619A243E9BbE7681Ff24E",
      decimals: 18,
      image: "",
      id: "HOTCROSS",
      text: "HOTCROSS"
    },
    { value: "0x4b9278b94a1112cAD404048903b8d343a810B07e", decimals: 18, image: "", id: "HIFI", text: "HIFI"},
    { value: "0x40EB746DEE876aC1E78697b7Ca85142D178A1Fc8", decimals: 18, image: "", id: "IAG", text: "IAG"},
    { value: "0x111111517e4929D3dcbdfa7CCe55d30d4B6BC4d6", decimals: 18, image: "", id: "ICHI", text: "ICHI"},
    { value: "0xF57e7e7C23978C3cAEC3C3548E3D615c346e79fF", decimals: 18, image: "", id: "IMX", text: "IMX"},
    { value: "0xf5f06fFa53Ad7F5914F493F16E57B56C8dd2eA80", decimals: 18, image: "", id: "JELLY", text: "JELLY" },
    { value: "0xE80C0cd204D654CEbe8dd64A4857cAb6Be8345a3", decimals: 18, image: "", id: "JPEG", text: "JPEG"},
    { value: "0x3af33bEF05C2dCb3C7288b77fe1C8d2AeBA4d789", decimals: 18, image: "", id: "KROM", text: "KROM"},
    { value: "0xA6586E19EF681b1AC0ED3D46413D199a555dBB95", decimals: 18, image: "", id: "LETSGO", text: "LETSGO" },
    { value: "0x514910771AF9Ca656af840dff83E8264EcF986CA", decimals: 18, image: "", id: "LINK", text: "LINK" },
    { value: "0x6DEA81C8171D0bA574754EF6F8b412F2Ed88c54D", decimals: 18, image: "", id: "LQTY", text: "LQTY" },
    { value: "0x5f98805A4E8be255a32880FDeC7F6728C6568bA0", decimals: 18, image: "", id: "LUSD", text: "LUSD" },
    { value: "0xAa4e3edb11AFa93c41db59842b29de64b72E355B", decimals: 18, image: "", id: "MFI", text: "MFI" },
    { value: "0x88ACDd2a6425c3FaAE4Bc9650Fd7E27e0Bebb7aB", decimals: 18, image: "", id: "MIST", text: "MIST"},
    { value: "0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2", decimals: 18, image: "", id: "MKR", text: "MKR" },
    { value: "0x33349B282065b0284d756F0577FB39c158F935e6", decimals: 18, image: "", id: "MPL", text: "MPL" },
    { value: "0xa3BeD4E1c75D00fa6f4E5E6922DB7261B5E9AcD2", decimals: 18, image: "", id: "MTA", text: "MTA"},
    { value: "0xB6Ca7399B4F9CA56FC27cBfF44F4d2e4Eef1fc81", decimals: 18, image: "", id: "MUSE", text: "MUSE" },
    { value: "0x333A4823466879eeF910A04D473505da62142069", decimals: 18, image: "", id: "NATION", text: "NATION" },
    { value: "0x2F109021aFe75B949429fe30523Ee7C0D5B27207", decimals: 18, image: "", id: "OCC", text: "OCC" },
    { value: "0x8207c1FfC5B6804F6024322CcF34F29c3541Ae26", decimals: 18, image: "", id: "OGN", text: "OGN"},
    { value: "0x9c354503C38481a7A7a51629142963F98eCC12D0", decimals: 18, image: "", id: "OGV", text: "OGV"},
    { value: "0x2A8e1E676Ec238d8A992307B495b45B3fEAa5e86", decimals: 18, image: "", id: "OUSD", text: "OUSD"},
    { value: "0x60bE1e1fE41c1370ADaF5d8e66f07Cf1C2Df2268", decimals: 18, image: "", id: "PERC", text: "PERC" },
    { value: "0x429881672b9ae42b8eba0e26cd9c73711b891ca5", decimals: 18, image: "", id: "PICKLE", text: "PICKLE" },
    { value: "0x0198f46f520F33cd4329bd4bE380a25a90536CD5", decimals: 18, image: "", id: "PLA", text: "PLA" },
    { value: "0xD478161C952357F05f0292B56012Cd8457F1cfbF", decimals: 18, image: "", id: "POLK", text: "POLK" },
    { value: "0x0cEC1A9154Ff802e7934Fc916Ed7Ca50bDE6844e", decimals: 18, image: "", id: "POOL", text: "POOL"},
    { value: "0x4dd28568D05f09b02220b09C2cb307bFd837cb95", decimals: 18, image: "", id: "PRINTS", text: "PRINTS" },
    { value: "0x466a756E9A7401B5e2444a3fCB3c2C12FBEa0a54", decimals: 18, image: "", id: "PUSd", text: "PUSd" },
    { value: "0x03ab458634910AaD20eF5f1C8ee96F1D6ac54919", decimals: 18, image: "", id: "RAI", text: "RAI" },
    { value: "0xf1f955016EcbCd7321c7266BccFB96c68ea5E49b", decimals: 18, image: "", id: "RLY", text: "RLY" },
    { value: "0xE94B97b6b43639E238c851A7e693F50033EfD75C", decimals: 18, image: "", id: "RNBW", text: "RNBW"},
    { value: "0xfA5047c9c78B8877af97BDcb85Db743fD7313d4a", decimals: 18, image: "", id: "ROOK", text: "ROOK" },
    { value: "0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE", decimals: 18, image: "", id: "SHIB", text: "SHIB"},
    { value: "0x6B3595068778DD592e39A122f4f5a5cF09C90fE2", decimals: 18, image: "", id: "SUSHI", text: "SUSHI" },
    { value: "0x9e10f61749c4952C320412A6B26901605Ff6Da1d", decimals: 18, image: "", id: "THEOS", text: "THEOS"},
    { value: "0x869d1b8610c038A6C4F37bD757135d4C29ae8917", decimals: 18, image: "", id: "TIME-2", text: "TIME" },
    { value: "0x0000000000085d4780B73119b644AE5ecd22b376", decimals: 18, image: "", id: "TUSD", text: "TUSD"},
    { value: "0x4e38D89362f7e5db0096CE44ebD021c3962aA9a0", decimals: 18, image: "", id: "UBQ", text: "UBQ" },
    { value: "0x90DE74265a416e1393A450752175AED98fe11517", decimals: 18, image: "", id: "UDT", text: "UDT"},
    { value: "0xcDa4e840411C00a614aD9205CAEC807c7458a0E3", decimals: 18, image: "", id: "UFI", text: "UFI" },
    { value: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", decimals: 6, image: "", id: "USDC", text: "USDC" },
    { value: "0xdAC17F958D2ee523a2206206994597C13D831ec7", decimals: 6, image: "", id: "USDT", text: "USDT"},
    { value: "0xa47c8bf37f92aBed4A126BDA807A7b7498661acD", decimals: 18, image: "", id: "UST", text: "UST"},
    { value: "0x249cA82617eC3DfB2589c4c17ab7EC9765350a18", decimals: 18, image: "", id: "VERSE", text: "VERSE" },
    { value: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599", decimals: 8, image: "", id: "WBTC", text: "WBTC"},
    { value: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", decimals: 18, image: "", id: "WETH", text: "WETH" },
    { value: "0xD2af830E8CBdFed6CC11Bab697bB25496ed6FA62", decimals: 18, image: "", id: "wOUSD", text: "wOUSD"},
    { value: "0x436dA116249044E8B4464F0Cf21Dd93311d88190", decimals: 18, image: "", id: "ZEUM", text: "ZEUM"},
    { value: "0x5d3a536E4D6DbD6114cc1Ead35777bAB948E3643", decimals: 8, image: "", id: "cDAI", text: "cDAI"},
    { value: "0x39AA39c021dfbaE8faC545936693aC917d5E7563", decimals: 8, image: "", id: "cUSDC", text: "cUSDC"},
    { value: "0x53dfEa0A8CC2A2A2e425E1C174Bc162999723ea0", decimals: 18, image: "", id: "jCHF", text: "jCHF"},
    { value: "0x0f17BC9a994b87b5225cFb6a2Cd4D667ADb4F20B", decimals: 18, image: "", id: "jEUR", text: "jEUR"},
    { value: "0x7409856CAE628f5d578B285B45669b36E7005283", decimals: 18, image: "", id: "jGBP", text: "jGBP"},
    { value: "0xe8D17542dfe79Ff4FBd4b850f2d39DC69c4489a2", decimals: 9, image: "", id: "kMPL", text: "kMPL"},
    { value: "0xe2f2a5C287993345a840Db3B0845fbC70f5935a5", decimals: 18, image: "", id: "mUSD", text: "mUSD"},
    { value: "0x57Ab1E02fEE23774580C119740129eAC7081e9D3", decimals: 18, image: "", id: "sUSD", text: "sUSD"},
    { value: "0x0F644658510c95CB46955e55D7BA9DDa9E9fBEc6", decimals: 18, image: "", id: "uAD", text: "uAD"},
    { value: "0x5894cFEbFdEdBe61d01F20140f41c5c49AedAe97", decimals: 18, image: "", id: "uAR", text: "uAR"},
    { value: "0x24265E2976571Be945FBBC6d7Ddda024Ad377c60", decimals: 18, image: "", id: "vFOX", text: "vFOX"},
    { value: "0x0d438F3b5175Bebc262bF23753C1E53d03432bDE", decimals: 18, image: "", id: "wNXM", text: "wNXM"},
    { value: "0xebF2096E01455108bAdCbAF86cE30b6e5A72aa52", decimals: 6, image: "", id: "XIDR", text: "XIDR"},
    { value: "0x70e8de73ce538da2beed35d14187f6959a8eca96", decimals: 6, image: "", id: "XSGD", text: "XSGD"},
    { value: "0x47BE779De87de6580d0548cde80710a93c502405", decimals: 18, image: "", id: "xRNBW", text: "xRNBW"},
    { value: "0x8798249c2E607446EfB7Ad49eC89dD1865Ff4272", decimals: 18, image: "", id: "xSUSHI", text: "xSUSHI"},
    { value: "0x0AaCfbeC6a24756c20D41914F2caba817C0d8521", decimals: 18, image: "", id: "YAM", text: "YAM"},
    { value: "0x69bBC3F8787d573F1BBDd0a5f40C7bA0Aee9BCC9", decimals: 18, image: "", id: "YUP", text: "YUP"},
    { value: "0x597ad1e0c13bfe8025993d9e79c69e1c0233522e", decimals: 6, image: "", id: "yUSDC", text: "yUSDC"},
  ],
  [GOERLI_ID]: [
    { value: "0x97cb342Cf2F6EcF48c1285Fb8668f5a4237BF862", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0xB4FBF271143F4FBf7B91A5ded31805e42b2208d6", decimals: 18, image: "", id: "WETH", text: "WETH" },
  ],
  [OPTIMISM_MAINNET_ID]: [
    { value: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0xB0B195aEFA3650A6908f15CdaC7D92F8a5791B0B", decimals: 18, image: "", id: "BOB", text: "BOB" },
  ],
  [POLYGON_MAINNET_ID]: [
    { value: "0x07Ed33a242BD9C08CA3C198e01189e35265024Da", decimals: 18, image: "", id: "WAGMI", text: "WAGMI"},
    { value: "0xD6DF932A45C0f255f85145f286eA0b292B21C90B", decimals: 18, image: "", id: "AAVE", text: "AAVE"},
    { value: "0xD7F3aaC7557c213b035C19Bd89bd693396accCD6", decimals: 18, image: "", id: "ART", text: "ART"},
    { value: "0xDB7Cb471dd0b49b29CAB4a1C14d070f27216a0Ab", decimals: 18, image: "", id: "BANK-2", text: "BANK"},
    { value: "0xB0B195aEFA3650A6908f15CdaC7D92F8a5791B0B", decimals: 18, image: "", id: "BOB", text: "BOB" },
    { value: "0xdAb529f40E671A1D4bF91361c21bf9f0C9712ab7", decimals: 18, image: "", id: "BUSD", text: "BUSD" },
    { value: "0x15818fEcC63980Df26D3a369bdD860d92A265b69", decimals: 18, image: "", id: "CBL", text: "CBL" },
    { value: "0x8505b9d2254A7Ae468c0E9dd10Ccea3A837aef5c", decimals: 18, image: "", id: "COMP", text: "COMP"},
    { value: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063", decimals: 18, image: "", id: "DAI", text: "DAI"},
    { value: "0xfdF80c001f182E76894DEA7dD10e52D9Fb0F9715", decimals: 18, image: "", id: "DANK", text: "DANK" },
    { value: "0x8C92e38eCA8210f4fcBf17F0951b198Dd7668292", decimals: 18, image: "", id: "DHT", text: "DHT" },
    { value: "0xbAe28251B2a4E621aA7e20538c06DEe010Bc06DE", decimals: 18, image: "", id: "DUSD", text: "DUSD" },
    { value: "0x59E9261255644c411AfDd00bD89162d09D862e38", decimals: 18, image: "", id: "ETHA", text: "ETHA" },
    { value: "0x525b43A49bE2Ed530e3516C22bd7ECbcF1586AD4", decimals: 18, image: "", id: "FS", text: "FS"},
    { value: "0xD8D9Ce0E4574028EA265cf4eB71d051337979d5A", decimals: 18, image: "", id: "GC", text: "GC" },
    { value: "0xa69d14d6369E414a32a5C7E729B7afbAfd285965", decimals: 4, image: "", id: "GCR", text: "GCR" },
    { value: "0x747033ea841324d3e8295bc31CcdBeC58E76165f", decimals: 18, image: "", id: "METAS", text: "METAS" },
    { value: "0x6f7C932e7684666C9fd1d44527765433e01fF61d", decimals: 18, image: "", id: "MKR", text: "MKR"},
    { value: "0xF501dd45a1198C2E1b5aEF5314A68B9006D842E0", decimals: 18, image: "", id: "MTA", text: "MTA"},
    { value: "0x580A84C73811E1839F75d86d75d88cCa0c241fF4", decimals: 18, image: "", id: "QI", text: "QI"},
    { value: "0x63a81936F9B9081Fac97506188e7ed9c7359ca9E", decimals: 18, image: "", id: "SHF", text: "SHF"},
    { value: "0x0b3F868E0BE5597D5DB7fEB59E1CADBb0fdDa50a", decimals: 18, image: "", id: "SUSHI", text: "SUSHI" },
    { value: "0x2e1AD108fF1D8C782fcBbB89AAd783aC49586756", decimals: 18, image: "", id: "TUSD", text: "TUSD"},
    { value: "0xf7E78d9C4c74df889A83C8C8d6D05BF70fF75876", decimals: 18, image: "", id: "UDT", text: "UDT"},
    { value: "0x3c205C8B3e02421Da82064646788c82f7bd753B9", decimals: 18, image: "", id: "UFI", text: "UFI"},
    { value: "0xb33EaAd8d922B1083446DC23f610c2567fB5180f", decimals: 18, image: "", id: "UNI", text: "UNI" },
    { value: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174", decimals: 6, image: "", id: "USDC", text: "USDC" },
    { value: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", decimals: 6, image: "", id: "USDT", text: "USDT"},
    { value: "0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6", decimals: 8, image: "", id: "WBTC", text: "WBTC"},
    { value: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619", decimals: 18, image: "", id: "WETH", text: "WETH"},
    { value: "0x8ca194A3b22077359b5732DE53373D4afC11DeE3", decimals: 18, image: "", id: "jCAD", text: "jCAD" },
    { value: "0xbD1463F02f61676d53fd183C2B19282BFF93D099", decimals: 18, image: "", id: "jCHF", text: "jCHF"},
    { value: "0x4e3Decbb3645551B8A19f0eA1678079FCB33fB4c", decimals: 18, image: "", id: "jEUR", text: "jEUR"},
    { value: "0x767058F11800FBA6A682E73A6e79ec5eB74Fac8c", decimals: 18, image: "", id: "jGBP", text: "jGBP"},
    { value: "0xa926db7a4CC0cb1736D5ac60495ca8Eb7214B503", decimals: 18, image: "", id: "jSGD", text: "jSGD"},
    { value: "0x53e0bca35ec356bd5dddfebbd1fc0fd03fabad39", decimals: 18, image: "", id: "LINK", text: "LINK"},
    { value: "0x6f8a06447ff6fcf75d803135a7de15ce88c1d4ec", decimals: 18, image: "", id: "SHIB", text: "SHIB"},
    { value: "0xC3C7d422809852031b44ab29EEC9F1EfF2A58756", decimals: 18, image: "", id: "LDO", text: "LDO"},
    { value: "0x5fe2B58c013d7601147DcdD68C143A77499f5531", decimals: 18, image: "", id: "GRT", text: "GRT"},
    { value: "0x50B728D8D964fd00C2d0AAD81718b71311feF68a", decimals: 18, image: "", id: "SNX", text: "SNX"},
    { value: "0xA1c57f48F0Deb89f569dFbE6E2B7f46D33606fD4", decimals: 18, image: "", id: "MANA", text: "MANA"},
    { value: "0x45c32fA6DF82ead1e2EF74d17b76547EDdFaFF89", decimals: 18, image: "", id: "FRAX", text: "FRAX"},
    { value: "0x172370d5Cd63279eFa6d502DAB29171933a610AF", decimals: 18, image: "", id: "CRV", text: "CRV"},
    { value: "0x553d3D295e0f695B9228246232eDF400ed3560B5", decimals: 18, image: "", id: "PAXG", text: "PAXG"},
    { value: "0x9c2C5fd7b07E95EE044DDeba0E97a665F142394f", decimals: 18, image: "", id: "1INCH", text: "1INCH"},
    { value: "0x3Cef98bb43d732E2F285eE605a8158cDE967D219", decimals: 18, image: "", id: "BAT", text: "BAT"},
    { value: "0x2B9E7ccDF0F4e5B24757c1E1a80e311E34Cb10c7", decimals: 18, image: "", id: "MASK", text: "MASK"},
    { value: "0x101A023270368c0D50BFfb62780F4aFd4ea79C35", decimals: 18, image: "", id: "ANKR", text: "ANKR"},
    { value: "0x282d8efCe846A88B159800bd4130ad77443Fa1A1", decimals: 18, image: "", id: "OCEAN", text: "OCEAN"},
    // { value: "0x0000000000000000000000000000000000001010", decimals: 18, image: "", id: "MATIC", text: "MATIC"},
    {
      value: "0xa3fa99a148fa48d14ed51d610c367c61876997f1",
      decimals: 18,
      image: "",
      id: "MAI",
      text: "MAI"
    },
    { value: "0xE840B73E5287865EEc17d250bFb1536704B43B21", decimals: 18, image: "", id: "mUSD", text: "mUSD"},
    { value: "0xe20b9e246db5a0d21bf9209e4858bc9a3ff7a034", decimals: 18, image: "", id: "pWBAN", text: "pWBAN" },
    { value: "0x086373fad3447f7f86252fb59d56107e9e0faafa", decimals: 18, image: "", id: "YUP", text: "YUP"},
    { value: "0x5eC03C1f7fA7FF05EC476d19e34A22eDDb48ACdc", decimals: 18, image: "", id: "ZED", text: "ZED"},
  ],
  [KAVA_MAINNET_ID]: [
    { value: "0xE1da44C0dA55B075aE8E2e4b6986AdC76Ac77d73", decimals: 18, image: "", id: "VARA", text: "VARA"},
    { value: "0xc86c7C0eFbd6A49B35E8714C5f59D99De09A225b", decimals: 18, image: "", id: "WKAVA", text: "WKAVA"},
    { value: "0xfA9343C3897324496A05fC75abeD6bAC29f8A40f", decimals: 6, image: "", id: "USDC", text: "USDC"},
    // { value: "0xfA9343C3897324496A05fC75abeD6bAC29f8A40f", decimals: 18, image: "", id: "DAI", text: "DAI"},
    // { value: "0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D", decimals: 18, image: "", id: "multiETH", text: "multiETH"}, //multiETH Multichain ETH
    // { value: "0xB44a9B6905aF7c801311e8F4E76932ee959c663C", decimals: 6, image: "", id: "multiUSDT", text: "multiUSDT"},//multichain Tether USDT
    { value: "0x919C1c267BC06a7039e03fcc2eF738525769109c", decimals: 6, image: "", id: "USDt", text: "USDt"},
    { value: "0x471EE749bA270eb4c1165B5AD95E614947f6fCeb", decimals: 18, image: "", id: "MIM", text: "MIM"},
    { value: "0xE5274E38E91b615D8822e8512a29A16FF1B9C4Af", decimals: 18, image: "", id: "PINKAV", text: "PINKAV"},
    { value: "0x15932E26f5BD4923d46a2b205191C4b5d5f43FE3", decimals: 6, image: "", id: "ATOM", text: "ATOM"},
    //0x765277EebeCA2e31912C9946eAe1021199B39C61 multiDAI 18 ->https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/DAI.png
    //0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D multiETH 18 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/ETH.png
    //0x818ec0A7Fe18Ff94269904fCED6AE3DaE6d6dC0b multiWBTC 8 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/WBTC.png

    //0xd86C8d4279CCaFbec840c782BcC50D201f277419 MARE 18 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/MARE.png
    //0xABd380327Fe66724FFDa91A87c772FB8D00bE488 BNB 18 ->https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/BNB.png
    //0xEB466342C4d449BC9f53A865D5Cb90586f405215 axlUSDC 6 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/axlUSDC.png
    //0x489e54EEc6C228A1457975Eb150A7EFb8350b5bE spVARA 18 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/spVARA.png
    //0xb829b68f57CC546dA7E5806A929e53bE32a4625D axlWETH 18 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/axlWETH.png
    //0x1a35EE4640b0A3B87705B0A4B45D227Ba60Ca2ad axlWBTC 8 ->https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/axlWBTC.png
    //0x7f5373AE26c3E8FfC4c77b7255DF7eC1A9aF52a6 axlUSDT  6 -> https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/axlUSDT.png
    { value: "0x7f5373AE26c3E8FfC4c77b7255DF7eC1A9aF52a6", decimals: 6, image: "", id: "axlUSDT", text: "axlUSDT"},
    { value: "0x1a35EE4640b0A3B87705B0A4B45D227Ba60Ca2ad", decimals : 8, image: "", id: "axlWBTC", text: "axlWBTC"},
    { value: "0xb829b68f57CC546dA7E5806A929e53bE32a4625D", decimals: 18, image: "", id: "axlWETH", text: "axlWETH"},
    { value: "0xEB466342C4d449BC9f53A865D5Cb90586f405215", decimals: 6, image: "", id: "axlUSDC", text: "axlUSDC"},
    { value: "0xABd380327Fe66724FFDa91A87c772FB8D00bE488", decimals: 18, image: "", id: "BNB", text: "BNB"},
    { value: "0xd86C8d4279CCaFbec840c782BcC50D201f277419", decimals: 18, image: "", id: "MARE", text: "MARE"},
    // { value : "0x818ec0A7Fe18Ff94269904fCED6AE3DaE6d6dC0b", decimals: 8, image: "", id: "multiWBTC", text: "multiWBTC"},
    // { value: "0x765277EebeCA2e31912C9946eAe1021199B39C61", decimals: 18, image: "", id: "multiDAI", text: "multiDAI"},
    { value: "0x06beE9E7238a331B68D83Df3B5B9B16d5DBa83ff", decimals: 6, image: "", id: "axlATOM", text: "axlATOM"},
    { value: "0xDb0E1e86B01c4ad25241b1843E407Efc4D615248", decimals: 18, image: "", id: "USX", text: "USX"},
    { value: "0x165DBb08de0476271714952C3C1F068693bd60D7", decimals: 18, image: "", id: "TAROT", text: "TAROT"},
    { value: "0x5E237e61469d1A5b85fA8fba63EB4D4498Ea8dEF", decimals: 18, image: "", id: "YFX", text: "YFX"},
    { value: "0xEffaE8eB4cA7db99e954adc060B736Db78928467", decimals: 18, image: "", id: "GMD", text: "GMD"},
    { value: "0x53a5dD07127739e5038cE81eff24ec503A6CC479", decimals: 18, image: "", id: "acsVARA", text: "acsVARA"},
    { value: "0xC09c73F7B32573d178138E76C0e286BA21085c20", decimals: 18, image: "", id: "QI", text: "QI"},
    { value: "0x0Fb3E4E84FB78C93E466a2117Be7bc8BC063E430", decimals: 18, image: "", id: "CHAM", text: "CHAM"},
    { value: "0x990e157fC8a492c28F5B50022F000183131b9026", decimals: 18, image: "", id: "LION", text: "LION"},
    // { value: "0x5C7e299CF531eb66f2A1dF637d37AbB78e6200C7", decimals: 18, image: "", id: "axlDAI", text: "axlDAI"},
    { value: "0xaf20f5f19698f1D19351028cd7103B63D30DE7d7", decimals: 18, image: "", id: "WAGMI", text: "WAGMI"},
  ],
  [KAVA_TESTNET_ID]: [
    { value: "0x720015d5Bb066F033325B822Df41C2A7A6FacadB", decimals: 6, image: "", id: "mUSDT", text: "mUSDT"},
    { value: "0x2898f7E4E5779462903b4ae31293f1271D7CBF01", decimals: 18, image: "", id: "wKava", text: "wKava"},
    { value: "0xC1b56538487d90628dA077aB8763DfE8080beA37", decimals: 6, image: "", id: "TEST", text: "TEST"},
    { value: "0xE0C16d6453CC587Ec8B98e02c90455Ca8dAFba1d", decimals: 18, image: "", id: "mAJP", text: "mAJP"},
    { value: "0xf164a7cD5B9304608e1E9995a8AD51E2b24F56C8", decimals: 6, image: "", id: "USDC", text: "USDC"},
    { value: "0x8c9FE2fA91e1Cbe5C1275ddEb2ba769b68d5Cc52", decimals: 18, image: "", id: "AJP", text: "AJP"},
  ],
  [CELO_MAINNET_ID]: [
    { value: "0x471ece3750da237f93b8e339c536989b8978a438", decimals: 18, image: "", id: "CELO", text: "CELO"},
    { value: "0x765de816845861e75a25fca122bb6898b8b1282a", decimals: 18, image: "", id: "cUSD", text: "cUSD"},
    // { value: "0xed6961928066d3238134933ee9cdd510ff157a6e", decimals: 18, image: "", id: "cDOGE", text: "cDOGE"},
    // { value: "0xef4229c8c3250c675f21bcefa42f58efbff6002a", decimals: 18, image: "", id: "USDC", text: "USDC"},
    { value: "0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73", decimals: 18, image: "", id: "cEUR", text: "cEUR"},
    { value: "0x456a3D042C0DbD3db53D5489e98dFb038553B0d0", decimals: 18, image: "", id: "Celo Kenyan Shilling", text: "cKES"}
  ]
};

const CUSTOM_TOKEN_ICONS: string[] = [
  "ALK",
  "ALCX",
  "AURORA",
  "ART",
  "ARCX",
  "BANK-1",
  "BANK-2",
  "BioFi",
  "BOB",
  "BREWSKI",
  "BTP",
  "BUSD",
  "bWBAN",
  "CBL",
  "CENT",
  "CELO",
  "CIRUS",
  "COLL",
  "COMBO",
  "COMP",
  "CRE8R",
  "CW",
  "CWAP",
  "D2D",
  "DAI",
  "DANK",
  "DHT",
  "DNT",
  "DOG",
  "DOUGH",
  "DSU",
  "DUSD",
  "EEFI",
  "ELFI",
  "ETHA",
  "HOTCROSS",
  "FLX-1",
  "FLX-2",
  "FRAK",
  "FS",
  "GC",
  "GCR",
  "GTC",
  "HIFI",
  "IAG",
  "ICHI",
  "IMX",
  "jCAD",
  "jCHF",
  "JELLY",
  "jEUR",
  "jJPY",
  "jGBP",
  "JPEG",
  "jSGD",
  "JADE",
  "KROM",
  "kMPL",
  "LETSGO",
  "LINK",
  "LQTY",
  "LUSD",
  "MAI",
  "METAS",
  "MFI",
  "MIST",
  "MKR",
  "MPL",
  "MTA",
  "mUSD",
  "MUSE",
  "NATION",
  "OGV",
  "OUSD",
  "PERC",
  "PICKLE",
  "PLS",
  "POLK",
  "POOL",
  "PRINTS",
  "PUSd",
  "pWBAN",
  "QI",
  "RAI",
  "RDNT",
  "RNBW",
  "ROOK",
  "SHF",
  "SWP",
  "THEOS",
  "TIME-1",
  "TIME-2",
  "TUSD",
  "uAD",
  "uAR",
  "UBQ",
  "UDT",
  "UFI",
  "USDCe-TIC-SLP.e",
  "USDP",
  "VERSE",
  "vFOX",
  "XIDR",
  "XSGD",
  "xRNBW",
  "WBTC",
  "wOUSD",
  "YAM",
  "YUP",
  "yUSDC",
  "ZEUM",
  "ZED",
  "MOTH",
];

const SYMBOL_COLLISIONS: { [chainId: number]: { [value: string]: string } } = {
  [AVALANCHE_MAINNET_ID]: {
    "0xb54f16fB19478766A268F172C9480f8da1a7c9C3": "TIME-1",
  },
  [ETHEREUM_MAINNET_ID]: {
    "0x24A6A37576377F63f194Caa5F518a60f45b42921": "BANK-1",
    "0x2d94AA3e47d9D5024503Ca8491fcE9A2fB4DA198": "BANK-2",
    "0x6243d8CEA23066d098a15582d81a598b4e8391F4": "FLX-1",
    "0x3Ea8ea4237344C9931214796d9417Af1A1180770": "FLX-2",
    "0x869d1b8610c038A6C4F37bD757135d4C29ae8917": "TIME-2",
  },
  [POLYGON_MAINNET_ID]: {
    "0xDB7Cb471dd0b49b29CAB4a1C14d070f27216a0Ab": "BANK-2",
  },
  // [CELO_MAINNET_ID]: {
  //   "0x471ece3750da237f93b8e339c536989b8978a438": "CELO"
  // }
  // [LINEA_MAINNET_ID]: {
  //   "0xD3003060E18A7afC318F050255291078e9cf76B3": "MOTH-1"
  // }
};

function getIconUrl(chainId: AjiraPayChainId, address: string, symbol: string): string {
  // Some tokens share the same symbol, e.g. Flex Ungovernance Token and Flux Token.
  let untangledSymbol = symbol;
  if (SYMBOL_COLLISIONS[chainId] && SYMBOL_COLLISIONS[chainId][address]) {
    untangledSymbol = SYMBOL_COLLISIONS[chainId][address];
  }
  // Some tokens are not part of the "trustwallet/assets" repository, we load them from "sablier-labs/assets".
  if (CUSTOM_TOKEN_ICONS.includes(untangledSymbol)) {
    return "https://raw.githubusercontent.com/sablier-labs/assets/main/tokens/" + untangledSymbol + ".png";
    //https://raw.githubusercontent.com/equilibre-finance/token-images/main/assets/DAI.png
  }

  let chain = "";
  switch (chainId) {
    case ARBITRUM_MAINNET_ID:
      chain = "arbitrum";
      break;
    case AVALANCHE_MAINNET_ID:
      chain = "avalanche";
      break;
    case BSC_MAINNET_ID:
      chain = "smartchain";
      break;
    case OPTIMISM_MAINNET_ID:
      chain = "optimism";
      break;
    case POLYGON_MAINNET_ID:
      chain = "polygon";
      break;
    case KAVA_MAINNET_ID:
      chain = "kava";
      break;
    case BSC_TESTNET_ID:
      chain = "bsc-testnet";
      break;
    case CELO_MAINNET_ID:
      chain = "celo"
      break;
    case LINEA_TESTNET_ID:
      chain = "linea-goerli"
      break;
    case LINEA_MAINNET_ID:
        chain = "linea"
        break;
    case BASE_MAINNET_CHAIN_ID:
        chain = "base"  
        break;
    default:
      chain = "ethereum";
  }

  return (
    "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/" +
    chain +
    "/assets/" +
    address +
    "/logo.png"
  );
}

export function getTokens(chainId: AjiraPayChainId): TokenItem[] {
  const tokensByChainId: TokenItem[] = TOKENS[chainId];
  if (!tokensByChainId) {
    return [];
    //throw Error(`No token configuration for ${chainId}`);
  }

  // Add the icon URL as a property to each token in the array.
  const tokensWithIcons = tokensByChainId.map((token) => {
    const tokenWithIcon = token;
    tokenWithIcon.image = getIconUrl(chainId, token.value, token.text);
    if(tokenWithIcon.text === "AJP" && tokenWithIcon.value === AJIRA_PAY_FINANCE_TOKEN){
      tokenWithIcon.image = ajira_pay_finance_logo.src
    }if(tokenWithIcon.text == "mUSDT" && tokenWithIcon.value === "0x720015d5Bb066F033325B822Df41C2A7A6FacadB"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "USDT" && tokenWithIcon.value === "0xccba190a3DA43289490237443724db5ABE73eE23"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "USDt" && tokenWithIcon.value === "0x919C1c267BC06a7039e03fcc2eF738525769109c"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "USDC" && tokenWithIcon.value === "0xfA9343C3897324496A05fC75abeD6bAC29f8A40f"){
      tokenWithIcon.image = usdc_logo.src
    }
    if(tokenWithIcon.text == "WKAVA" && tokenWithIcon.value === "0xc86c7C0eFbd6A49B35E8714C5f59D99De09A225b"){
      tokenWithIcon.image = kava_logo.src
    }
    if(tokenWithIcon.text == "VARA" && tokenWithIcon.value === "0xE1da44C0dA55B075aE8E2e4b6986AdC76Ac77d73"){
      tokenWithIcon.image = vara_token_logo.src
    }
    if(tokenWithIcon.text == "multiETH" && tokenWithIcon.value === "0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D"){
      tokenWithIcon.image = multiEth.src
    }
    if(tokenWithIcon.text == "axlUSDT" && tokenWithIcon.value === "0x7f5373AE26c3E8FfC4c77b7255DF7eC1A9aF52a6"){
      tokenWithIcon.image = axlUSDT.src
    }
    if(tokenWithIcon.text == "axlWBTC" && tokenWithIcon.value === "0x1a35EE4640b0A3B87705B0A4B45D227Ba60Ca2ad"){
      tokenWithIcon.image = axlWBTC.src
    }
    if(tokenWithIcon.text == "axlWETH" && tokenWithIcon.value === "0xb829b68f57CC546dA7E5806A929e53bE32a4625D"){
      tokenWithIcon.image = axlWETH.src
    }
    if(tokenWithIcon.text == "axlUSDC" && tokenWithIcon.value === "0xEB466342C4d449BC9f53A865D5Cb90586f405215"){
      tokenWithIcon.image = axlUSDC.src
    }
    if(tokenWithIcon.text == "BNB" && tokenWithIcon.value === "0xABd380327Fe66724FFDa91A87c772FB8D00bE488"){
      tokenWithIcon.image = BNB.src
    }
    if(tokenWithIcon.text == "MARE" && tokenWithIcon.value === "0xd86C8d4279CCaFbec840c782BcC50D201f277419"){
      tokenWithIcon.image = MARE_Logo.src
    }
    if(tokenWithIcon.text == "multiWBTC" && tokenWithIcon.value === "0x818ec0A7Fe18Ff94269904fCED6AE3DaE6d6dC0b"){
      tokenWithIcon.image = multiWBTC.src
    }
    if(tokenWithIcon.text == "multiETH" && tokenWithIcon.value === "0xE3F5a90F9cb311505cd691a46596599aA1A0AD7D"){
      tokenWithIcon.image = multiEth.src
    }
    if(tokenWithIcon.text == "multiUSDT" && tokenWithIcon.value === "0xB44a9B6905aF7c801311e8F4E76932ee959c663C"){
      tokenWithIcon.image = multiUSDT.src
    }
    if(tokenWithIcon.text == "multiDAI" && tokenWithIcon.value === "0x765277EebeCA2e31912C9946eAe1021199B39C61"){
      tokenWithIcon.image = multiDAI.src
    }
    if(tokenWithIcon.text == "axlATOM" && tokenWithIcon.value === "0x06beE9E7238a331B68D83Df3B5B9B16d5DBa83ff"){
      tokenWithIcon.image = axlATOM.src
    }
    if(tokenWithIcon.text == "USX" && tokenWithIcon.value === "0xDb0E1e86B01c4ad25241b1843E407Efc4D615248"){
      tokenWithIcon.image = USX.src
    }
    if(tokenWithIcon.text == "TAROT" && tokenWithIcon.value === "0x165DBb08de0476271714952C3C1F068693bd60D7"){
      tokenWithIcon.image = TAROT.src
    }
    if(tokenWithIcon.text == "YFX" && tokenWithIcon.value === "0x5E237e61469d1A5b85fA8fba63EB4D4498Ea8dEF"){
      tokenWithIcon.image = YFX_LOGO.src
    }
    if(tokenWithIcon.text == "GMD" && tokenWithIcon.value === "0xEffaE8eB4cA7db99e954adc060B736Db78928467"){
      tokenWithIcon.image = GMD_LOGO.src
    }
    if(tokenWithIcon.text == "acsVARA" && tokenWithIcon.value === "0x53a5dD07127739e5038cE81eff24ec503A6CC479"){
      tokenWithIcon.image = acsVara.src
    }
    if(tokenWithIcon.text == "CHAM" && tokenWithIcon.value === "0x0Fb3E4E84FB78C93E466a2117Be7bc8BC063E430"){
      tokenWithIcon.image = Champ_Logo.src
    }
    if(tokenWithIcon.text == "LION" && tokenWithIcon.value === "0x990e157fC8a492c28F5B50022F000183131b9026"){
      tokenWithIcon.image = LION_Logo.src
    }
    if(tokenWithIcon.text == "wKava" && tokenWithIcon.value === "0x2898f7E4E5779462903b4ae31293f1271D7CBF01"){
      tokenWithIcon.image = kava_logo.src
    }
    if(tokenWithIcon.text == "MIM" && tokenWithIcon.value === "0x471EE749bA270eb4c1165B5AD95E614947f6fCeb"){
      tokenWithIcon.image = MIM_LOGO.src
    }
    if(tokenWithIcon.text == "PINKAV" && tokenWithIcon.value === "0xE5274E38E91b615D8822e8512a29A16FF1B9C4Af"){
      tokenWithIcon.image = PINKAV_LOGO.src
    }
    if(tokenWithIcon.text == "TEST" && tokenWithIcon.value === "0xC1b56538487d90628dA077aB8763DfE8080beA37"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "mAJP" && tokenWithIcon.value === "0xE0C16d6453CC587Ec8B98e02c90455Ca8dAFba1d"){
      tokenWithIcon.image = ajira_pay_finance_logo.src
    }
    if(tokenWithIcon.text == "USDC" && tokenWithIcon.value === "0xf164a7cD5B9304608e1E9995a8AD51E2b24F56C8"){
      tokenWithIcon.image = usdc_logo.src
    }
    if(tokenWithIcon.text == "AJP" && tokenWithIcon.value === "0x8c9FE2fA91e1Cbe5C1275ddEb2ba769b68d5Cc52"){
      tokenWithIcon.image = ajira_pay_finance_logo.src
    }
    if(tokenWithIcon.text == "ATOM" && tokenWithIcon.value === "0x15932E26f5BD4923d46a2b205191C4b5d5f43FE3"){
      tokenWithIcon.image = ATOM_LOGO.src
    }
    if(tokenWithIcon.text == "CELO" && tokenWithIcon.value === "0x471ece3750da237f93b8e339c536989b8978a438"){
      tokenWithIcon.image = CELO_LOGO.src
    }
    if(tokenWithIcon.text == "cUSD" && tokenWithIcon.value === "0x765de816845861e75a25fca122bb6898b8b1282a"){
      tokenWithIcon.image = cUSD_LOGO.src
    }
    if(tokenWithIcon.text == "cEUR" && tokenWithIcon.value === "0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73"){
      tokenWithIcon.image = cEUR_LOGO.src
    }
    if(tokenWithIcon.text == "USDT" && tokenWithIcon.value === "0xA219439258ca9da29E9Cc4cE5596924745e12B93"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "USDC" && tokenWithIcon.value === "0x176211869cA2b568f2A7D4EE941E073a821EE1ff"){
      tokenWithIcon.image = usdc_logo.src
    }
    if(tokenWithIcon.text == "MATIC" && tokenWithIcon.value === "0x265B25e22bcd7f10a5bD6E6410F10537Cc7567e8"){
      tokenWithIcon.image = Polygon_Matic_Logo.src
    }
    if(tokenWithIcon.text == "UNI" && tokenWithIcon.value === "0x636B22bC471c955A8DB60f28D4795066a8201fa3"){
      tokenWithIcon.image = Uniswap_Logo.src
    }
    if(tokenWithIcon.text == "AVAX" && tokenWithIcon.value === "0x5471ea8f739dd37E9B81Be9c5c77754D8AA953E4"){
      tokenWithIcon.image = AVAX_LOGO.src
    }
    if(tokenWithIcon.text == "WETH" && tokenWithIcon.value === "0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f"){
      tokenWithIcon.image = WETH_LOGO.src
    }
    if(tokenWithIcon.text == "MIM" && tokenWithIcon.value === "0xDD3B8084AF79B9BaE3D1b668c0De08CCC2C9429A"){
      tokenWithIcon.image =MIM_LOGO.src
    }
    if(tokenWithIcon.text == "BNB" && tokenWithIcon.value === "0xf5C6825015280CdfD0b56903F9F8B5A2233476F5"){
      tokenWithIcon.image = BNB.src
    }
    if(tokenWithIcon.text == "MATIC" && tokenWithIcon.value === "0x0000000000000000000000000000000000001010"){
      tokenWithIcon.image = Polygon_Matic_Logo.src
    }
    if(tokenWithIcon.text == "USDC" && tokenWithIcon.value === "0xf56dc6695cF1f5c364eDEbC7Dc7077ac9B586068"){
      tokenWithIcon.image = usdc_logo.src
    }
    if(tokenWithIcon.text == "USDT" && tokenWithIcon.value === "0x1990BC6dfe2ef605Bfc08f5A23564dB75642Ad73"){
      tokenWithIcon.image = usdt_logo.src
    }
    if(tokenWithIcon.text == "WETH" && tokenWithIcon.value === "0x2C1b868d6596a18e32E61B901E4060C872647b6C"){
      tokenWithIcon.image = WETH_LOGO.src
    } 
    if(tokenWithIcon.text == "SHIB" && tokenWithIcon.value === "0x6f8a06447ff6fcf75d803135a7de15ce88c1d4ec"){
      tokenWithIcon.image = SHIBA_INU_LOGO.src
    }
    if(tokenWithIcon.text == "LDO" && tokenWithIcon.value === "0xC3C7d422809852031b44ab29EEC9F1EfF2A58756"){
      tokenWithIcon.image = LIDO_DAO_TOKEN.src
    }
    if(tokenWithIcon.text == "GRT" && tokenWithIcon.value === "0x5fe2B58c013d7601147DcdD68C143A77499f5531"){
      tokenWithIcon.image = GRAPH_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "MANA" && tokenWithIcon.value === "0xA1c57f48F0Deb89f569dFbE6E2B7f46D33606fD4"){
      tokenWithIcon.image = DECENTRALAND_MANA_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "FRAX" && tokenWithIcon.value === "0x45c32fA6DF82ead1e2EF74d17b76547EDdFaFF89"){
      tokenWithIcon.image = FRAX_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "1INCH" && tokenWithIcon.value === "0x9c2C5fd7b07E95EE044DDeba0E97a665F142394f"){
      tokenWithIcon.image = _1INCH_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "BAT" && tokenWithIcon.value === "0x3Cef98bb43d732E2F285eE605a8158cDE967D219"){
      tokenWithIcon.image = BAT_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "OCEAN" && tokenWithIcon.value === "0x282d8efCe846A88B159800bd4130ad77443Fa1A1"){
      tokenWithIcon.image = OCEAN_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "WAGMI" && tokenWithIcon.value === "0xaf20f5f19698f1D19351028cd7103B63D30DE7d7"){
      tokenWithIcon.image = WAGMI_LOGO.src
    }
    if(tokenWithIcon.text == "WAGMI" && tokenWithIcon.value === "0x07Ed33a242BD9C08CA3C198e01189e35265024Da"){
      tokenWithIcon.image = WAGMI_LOGO.src
    }
    if(tokenWithIcon.text == "MENDI" && tokenWithIcon.value === "0x43E8809ea748EFf3204ee01F08872F063e44065f"){
      tokenWithIcon.image = MENDI_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "STG" && tokenWithIcon.value === "0x808d7c71ad2ba3FA531b068a2417C63106BC0949"){
      tokenWithIcon.image = STG_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "LYNX" && tokenWithIcon.value === "0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af"){
      tokenWithIcon.image = LYNEX_TOKEN_LOGO.src
    }
    if(tokenWithIcon.text == "BRN" && tokenWithIcon.value == "0x926ecC7687fCFB296E97a2b4501F41A6f5F8C214"){
      tokenWithIcon.image = BRN_METAVERSE_LOGO.src
    }
    if(tokenWithIcon.text == "cKES" && tokenWithIcon.value == "0x456a3D042C0DbD3db53D5489e98dFb038553B0d0"){
      tokenWithIcon.image = CELO_KENYAN_SHILLING_LOGO.src
    }
    if(tokenWithIcon.text == "REX" && tokenWithIcon.value == "0xEfD81eeC32B9A8222D1842ec3d99c7532C31e348"){
      tokenWithIcon.image = REX_LOGO.src;
    }
    if(tokenWithIcon.text == "FOXY" && tokenWithIcon.value == "0x5fbdf89403270a1846f5ae7d113a989f850d1566"){
      tokenWithIcon.image = Foxy_Token_Logo.src;
    }
    if(tokenWithIcon.text == "CROAK" && tokenWithIcon.value == "0xaCb54d07cA167934F57F829BeE2cC665e1A5ebEF"){
      tokenWithIcon.image = Croak_Token_Logo.src;
    }
    if(tokenWithIcon.text == "ZERO" && tokenWithIcon.value == "0x78354f8DcCB269a615A7e0a24f9B0718FDC3C7A7"){
      tokenWithIcon.image = Zerolend_Token_Logo.src;
    }
    if(tokenWithIcon.text == "BOL" && tokenWithIcon.value == "0xb171EF5cD8d320D52F257924A0E0d41E6f5c40D9"){
      tokenWithIcon.image = BankOfLinea_Token_Logo.src;
    }
    if(tokenWithIcon.text == "LPUSS" && tokenWithIcon.value == "0x81BE2aCB2e9291dB6400f9f6a4D0f35f24de2E77"){
      tokenWithIcon.image = LPUSS_LOGO.src;
    }
    if(tokenWithIcon.text == "ROGUE" && tokenWithIcon.value == "0x38a67021bbe639cab6120c553719b5cfa60f3f18"){
      tokenWithIcon.image = ROQUE_LOGO.src;
    }
    if(tokenWithIcon.text == "REX33" && tokenWithIcon.value == "0xe4eEB461Ad1e4ef8b8EF71a33694CCD84Af051C4"){
      tokenWithIcon.image = REX_33_LOGO.src;
    }
    if(tokenWithIcon.text == "BEAVER" && tokenWithIcon.value == "0x880A3Ae90f989030708A529ABd841589053c1dC2"){
      tokenWithIcon.image = BEAVER_TOKEN_LOGO.src;
    }
    if(tokenWithIcon.text == "asUSD" && tokenWithIcon.value == "0xa500000000e482752f032ea387390b6025a2377b"){
      tokenWithIcon.image = Astera_USD_TOKEN_LOGO.src;
    }
    if(tokenWithIcon.text == "wstETH" && tokenWithIcon.value == "0xb5bedd42000b71fdde22d3ee8a79bd49a568fc8f"){
      tokenWithIcon.image = wstETH_LOGO.src;
    }
    if(tokenWithIcon.text == "frxETH" && tokenWithIcon.value == "0xb1afd04774c02ae84692619448b08ba79f19b1ff"){
      tokenWithIcon.image = frxETH_LOGO.src;
    }
    if(tokenWithIcon.text == "frxUSD" && tokenWithIcon.value == "0xc7346783f5e645aa998b106ef9e7f499528673d8"){
      tokenWithIcon.image = frxUSD_LOGO.src;
    }
    if(tokenWithIcon.text == "xREX" && tokenWithIcon.value == "0xc93b315971a4f260875103f5da84cb1e30f366cc"){
      tokenWithIcon.image = xREX_LOGO.src;
    }
    if(tokenWithIcon.text == "weETH" && tokenWithIcon.value == "0x1bf74c010e6320bab11e2e5a532b5ac15e0b8aa6"){
      tokenWithIcon.image = weETH_LOGO.src;
    }
    if(tokenWithIcon.text == "wrsETH" && tokenWithIcon.value == "0xd2671165570f41bbb3b0097893300b6eb6101e6c"){
      tokenWithIcon.image = wrsETH_LOGO.src;
    }
    if(tokenWithIcon.text == "ezETH" && tokenWithIcon.value == "0x2416092f143378750bb29b79ed961ab195cceea5"){
      tokenWithIcon.image = renzoStakedETH_LOGO.src;
    }
    if(tokenWithIcon.text == "IBEX" && tokenWithIcon.value == "0xcf0f95e34f25d1bb3d9cad3cbb2eb40dab7c3841"){
      tokenWithIcon.image = IBEX_Token_Logo.src;
    }
    if(tokenWithIcon.text == "ELITE" && tokenWithIcon.value == "0x30c8cf6b46aa4df3f9fbc2857aca92f10a6cad7f"){
      tokenWithIcon.image = ELITE_Token_Logo.src;
    }
    if(tokenWithIcon.text == "LINDA" && tokenWithIcon.value == "0x82cc61354d78b846016b559e3ccd766fa7e793d5"){
      tokenWithIcon.image = LINDA_Token_Logo.src;
    }
    if(tokenWithIcon.text == "CWC" && tokenWithIcon.value == "0x092b9e25a7d143c83d44c27194f5cee7c1150f22"){
      tokenWithIcon.image = CatWifCap_Meme_Token_Logo.src;
    }
    if(tokenWithIcon.text == "LINEA" && tokenWithIcon.value == "0x1789e0043623282D5DCc7F213d703C6D8BAfBB04"){
      tokenWithIcon.image = LINEA_Token_Logo.src;
    }
    // if(tokenWithIcon.text == "MOTH" && tokenWithIcon.id == "MOTH" && tokenWithIcon.value == "0xD3003060E18A7afC318F050255291078e9cf76B3" && chainId == 59144){
    //   tokenWithIcon.image = MOTH_V2_Token_Logo.src;
    // }
    if(tokenWithIcon.text == "mUSD" && tokenWithIcon.value == "0xaca92e438df0b2401ff60da7e4337b687a2435da"){
      tokenWithIcon.image = MetamaskUSDTokenLogo.src;
    }

    return tokenWithIcon;
  });

  // Sort the tokens alphabetically.
  const sortedTokens = sortBy(tokensWithIcons, "text");

  return sortedTokens;
}

export function getTokenInfo(tokenAddress: string|undefined, chainId: AjiraPayChainId){
  const tokens = getTokens(chainId)
  const searchItem = tokens.find(token => token.value.toLowerCase() == tokenAddress?.toLowerCase())
  return searchItem?.image
}

export function getTokenDecimals(tokenAddress: string|undefined, chainId:AjiraPayChainId){
  const tokens = getTokens(chainId)
  const searchItem = tokens.find(token => token.value.toLowerCase() == tokenAddress?.toLowerCase())
  if(searchItem){
     return searchItem?.decimals 
  }else{
    return DEFAULT_TOKEN_DECIMALS
  }
}

export function getTokenSymbol(tokenAddress: string|undefined, chainId: AjiraPayChainId){
  const tokens = getTokens(chainId)
  const searchItem = tokens.find(token => token.value.toLowerCase() == tokenAddress?.toLowerCase())
  if(searchItem){
    return searchItem.text
  }
}