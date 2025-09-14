import { useState, useEffect, useMemo } from 'react'
import { useAccount, useChainId } from 'wagmi'
import { ethers, Signer } from 'ethers';

import { 
    ARBITRUM_MAINNET_ID, 
    AVALANCHE_MAINNET_ID, 
    BSC_MAINNET_ID, 
    BSC_TESTNET_ID,
    ETHEREUM_MAINNET_ID , 
    GOERLI_ID, 
    OPTIMISM_MAINNET_ID, 
    POLYGON_MAINNET_ID,
    KAVA_MAINNET_ID,
    KAVA_TESTNET_ID,
    CELO_MAINNET_ID,
    LINEA_MAINNET_ID,
    LINEA_TESTNET_ID,
    BASE_MAINNET_CHAIN_ID,
    AjiraPayChainId
} from '@/helpers/tokens';

import {
    STREAM_ADDRESS_ARBITRUM_ONE_GOERLI,
    STREAM_ADDRESS_ARBITRUM_ONE_MAINNET,
    STREAM_ADDRESS_BSC_MAINNET,
    STREAM_ADDRESS_BSC_TESTNET_PROXY,
    SREATM_ADDRESS_BSC_TESTNET_IMPELEMENTATION,
    STREAM_ADDRESS_CELO_ALFAJORES,
    STREAM_ADDRESS_CELO_MAINNET,
    STREAM_ADDRESS_ETHEREUM_GOERLI,
    STREAM_ADDRESS_ETHEREUM_MAINNET,
    STREAM_VAULT_ADDRESS_KAVA_MAINNET_V1,
    STREAM_ADDRESS_KAVA_TESTNET,
    STREAM_ADDRESS_OPTMISM_GOERLI,
    STREAM_ADDRESS_OPTIMISM_MAINNET,
    STREAM_ADDRESS_POLYGON_MAINNET,
    STREAM_ADDRESS_POLYGON_MUMABI,
    STREAM_ADDRESS_KAVA_TESTNET_V2,
    STREAM_ADDRESS_KAVA_TESTNET_V3,
    STREAM_KAVA_EVM_TESTNET_V2_CONTRACT_ADRESS,
    STREAM_KAVA_EVM_TESTNET_V3_CONTRACT_ADDRESS,
    STREAM_KAVA_EVM_TESTNET_CONTRACT_ADDRESS_V4,
    KAVA_EVM_TESTNET_STREAM_VAULT_V5,
    CELO_MAINNET_STREAM_VAULT_V1_ADDRESS,
    POLYGON_POS_MAINNET_STREAM_VAULT_V1_ADDRESS,
    POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ADDRESS,
    ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ADDRESS,
    LINEA_TESTNET_V1_STREAM_VAULT_ADDRESS,
    LINEA_MAINNET_V1_STREAM_VAULT_ADDRESS,
    BSC_MAINNET_V2_STREAM_CONTRACT_ADDRESS,
    CELO_MAINNET_V2_STREAM_CONTRACT_ADDRESS,
    BASE_MAINNET_STREAM_CONTRACT_ADDRESS,
    LINEA_MAINNET_BATCH_STREAM_V2_CONTRACT_ADDRESS
} from '@/lib/constants/addresses';

//KAVA
import { KAVA_MAINNET_STREAM_VAULT_V1_ABI } from '@/lib/constants/abis/stream_vault_kava_mainnet_v1_abi';
import KAVA_TESTNET_STREAM_ABI  from '@/lib/constants/abis/stream_kava_test';
import KAVA_TESTNET_STREAM_V2_ABI  from '@/lib/constants/abis/kava_testnet_stream_v2';
import KAVA_TESTNET_STREAM_V3_ABI from '@/lib/constants/abis/stream_kava_testnet_v3'
import KAVA_EVM_TESTNET_STREAM_V2_ABI from '@/lib/constants/abis/kava_evm_stream_testnet_v2'
import KAVA_EVM_TESTNET_STREAM_V3_CONTRACT_ABI from '@/lib/constants/abis/kava_evm_testnet_stream_v3'
import KAVA_EVM_TESTNET_STREAM_V4_CONTRACT_ABI from '@/lib/constants/abis/kava_evm_testnet_stream_abi_v4'
import KAVA_EVM_TESTNET_STREAM_VAULT_V5_CONTRACT_ABI from '@/lib/constants/abis/kava_evm_testnet_stream_vault_v4'

import { POLYGON_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_polygon_mainnet';
import { ETHEREUM_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_ethereum_mainnet';
import { OPTIMISM_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_optimism_mainnet';
import { CELO_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_celo_mainnet';
import { ARBITRUM_ONE_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_arbitrum_mainnet';
import { BSC_MAINNET_STREAM_ABI } from '@/lib/constants/abis/stream_bsc_mainnet';
import BSC_TESTNET_STREAM_IMPLEMENTATION_ABI  from '@/lib/constants/abis/stream_bsc_testnet'

//LINEA
import LINEA_MAINNET_V1_STREAM_VAULT_ABI from '@/lib/constants/abis/linea_mainnet_stream_vault_v1_abi'
import LINEA_TESTNET_V1_STREAM_VAULT_ABI from '@/lib/constants/abis/linea_testnet_v1_stream_vault'

//CELO
import CELO_STREAM_MAINNET_ABI_V1 from '@/lib/constants/abis/celo_mainnet_stream_vault_abi'

//Polygon POS
import POLYGON_POS_MAINNET_STREAM_ABI_V1 from '@/lib/constants/abis/polygon_pos_mainnet_stream_vault'


import { AJIRA_PAY_STREAM_ABI } from '@/lib/constants/abis';

import { AddressZero } from "@ethersproject/constants";
import { Contract, ContractInterface } from "@ethersproject/contracts";
import { JsonRpcProvider, Provider, getDefaultProvider, BaseProvider, Web3Provider, JsonRpcSigner } from "@ethersproject/providers";

//MIGRATIONS TO V2 WITH SUBGRAPH APP
//Contracts
import { LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ADDRESS, 
    LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ADDRESS } from '@/lib/constants/addresses';


//ABIs
import LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ABI from '@/lib/constants/abis/linea_goerli_migrated_stream_contract_abi'
import LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ABI from '@/lib/constants/abis/linea_mainnet_migrated_stream_contract_abi'
import POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ABI from '@/lib/constants/abis/polygon_pos_mainnet_v2_stream_contract_abi_subgraph_impl'
import ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ABI from '@/lib/constants/abis/arbitrum_one_mainnet_v2_stream_contract_abi'
import BSC_MAINNET_V2_STREAM_CONTRACT_ABI from '@/lib/constants/abis/bsc_mainnet_v2_stream_contract'
import CELO_MAINNET_V2_STREAM_CONTRACT_ABI from '@/lib/constants/abis/celo_mainnet_v2_stream_contract_abi'
import BASE_MAINNET_V2_STREAM_CONTRACT_ABI from '@/lib/constants/abis/base_mainnet_stream_abi'

import LINEA_MAINNET_V2_BATCH_STREAM_CONTRACT_ABI from "@/lib/constants/abis/batch_streams/linea_v2_batch_stream_contract_abi"

const KAVA_MAINNET_ANKR_RPC= process.env.NEXT_PUBLIC_ANKR_KAVA_EVM_RPC

const KAVA_MAINNET_NODIES_RPC = process.env.NEXT_PUBLIC_KAVA_EVM_MAINNET_NODIES_RPC
const infuraKey: string = '9a05b8761bf046b1b808f748d6567107'// getEnvVarByKey("NEXT_PUBLIC_REACT_APP_INFURA_API_KEY");
const Infura_Api_Key = process.env.NEXT_PUBLIC_INFURA_API_KEY

export function useContract(isSigner: boolean, abi: ContractInterface, contractAddress?: string): Contract {
    const chainId = useChainId()
    const { address } = useAccount()
    const [ activeSigner, setActiveSigner ] = useState<JsonRpcSigner>()

    const provider = useMemo(() => {
      let url;
      switch (chainId) {
        case ARBITRUM_MAINNET_ID:
          return new JsonRpcProvider("https://arbitrum-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "arbitrum-mainnet",
          });
        case AVALANCHE_MAINNET_ID:
          return new JsonRpcProvider("https://api.avax.network/ext/bc/C/rpc/", {
            chainId: chainId,
            name: "avalanche-c",
          });
        case BSC_MAINNET_ID:
          return new JsonRpcProvider("https://bsc-dataseed1.ninicoin.io", { 
            chainId: chainId, 
            name: "bsc" 
        });
        case BSC_TESTNET_ID:
          return new JsonRpcProvider("https://data-seed-prebsc-1-s1.binance.org:8545/",{
            chainId: chainId,
            name: "bsc-testnet"
          })
        case ETHEREUM_MAINNET_ID:
          return new JsonRpcProvider("https://mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "ethereum",
          });
        case GOERLI_ID:
          return new JsonRpcProvider("https://goerli.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "goerli",
          });
        case OPTIMISM_MAINNET_ID:
          return new JsonRpcProvider("https://optimism-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "optimism-mainnet",
          });
        case POLYGON_MAINNET_ID:
          return new JsonRpcProvider("https://polygon-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "polygon-mainnet",
          });
        case KAVA_MAINNET_ID:
            return new JsonRpcProvider(
              //"https://evm.kava.io", 
              'https://kava-evm.publicnode.com',
              //KAVA_MAINNET_NODIES_RPC,
              {
                chainId: chainId,
                name: "kava-mainnet",
            });
        case CELO_MAINNET_ID: //wss://forno.celo.org/ws , https://celo.quickestnode.com
            return new JsonRpcProvider(
              `https://celo-mainnet.infura.io/v3/${Infura_Api_Key}`, 
              //'https://celo.drpc.org',
              {
                chainId: chainId,
                name: "celo", //celo-mainnet
            });
        case KAVA_TESTNET_ID:
            return new JsonRpcProvider("https://evm.testnet.kava.io", {
                chainId: chainId,
                name: "kava",
            });
        case LINEA_TESTNET_ID:
          return new JsonRpcProvider(`https://linea-goerli.infura.io/v3/${Infura_Api_Key}`, {
            chainId: chainId,
            name: 'linea-goerli'
          })
        case LINEA_MAINNET_ID:
          return new JsonRpcProvider(`https://rpc.linea.build`, { //https://linea-mainnet.infura.io/v3/${Infura_Api_Key}
            chainId: chainId,
            name: 'linea-mainnet'
          })
        case BASE_MAINNET_CHAIN_ID:
          return new JsonRpcProvider(`https://base.drpc.org`, {
            chainId: chainId,
            name: 'base'
          })
        default:
          return getDefaultProvider();
      }
    }, [chainId]);

    useEffect(() => {
      if (!isSigner || !address || !contractAddress) {
        setActiveSigner(undefined);
        return;
      }

      const fetchSigner = async () => {
        try {
          const _provider = new JsonRpcProvider(KAVA_MAINNET_NODIES_RPC || 'https://data-seed-prebsc-2-s2.binance.org:8545/', {
            chainId: chainId,
            name: 'kava',
          });
          const signer = _provider.getSigner(address);
          setActiveSigner(signer);
        } catch (error) {
          console.error('Error fetching signer:', error);
          setActiveSigner(undefined);
        }
      };

      fetchSigner();
  }, [isSigner, address, chainId, contractAddress]);
  
  return useMemo(() => {
    if (!contractAddress) {
      return new Contract(AddressZero, [], provider);
    }

    try {
      return new Contract(contractAddress, abi, activeSigner || provider);
    } catch (error) {
      console.error('Error creating contract:', error);
      return new Contract(AddressZero, [], provider);
    }
  }, [contractAddress, abi, provider, activeSigner]);
}

export function useGetContractByChainId(
  isSigner: boolean, 
  abi: ContractInterface, 
  chainId: number,
  contractAddress?: string
): Contract {
    const { address } = useAccount()
    const [ activeSigner, setActiveSigner ] = useState<JsonRpcSigner>()

    const provider = useMemo(() => {
      let url;
      switch (chainId) {
        case ARBITRUM_MAINNET_ID:
          return new JsonRpcProvider("https://arbitrum-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "arbitrum-mainnet",
          });
        case AVALANCHE_MAINNET_ID:
          return new JsonRpcProvider("https://api.avax.network/ext/bc/C/rpc/", {
            chainId: chainId,
            name: "avalanche-c",
          });
        case BSC_MAINNET_ID:
          return new JsonRpcProvider("https://bsc-dataseed1.ninicoin.io", { 
            chainId: chainId, 
            name: "bsc" 
        });
        case BSC_TESTNET_ID:
          return new JsonRpcProvider("https://data-seed-prebsc-1-s1.binance.org:8545/",{
            chainId: chainId,
            name: "bsc-testnet"
          })
        case ETHEREUM_MAINNET_ID:
          return new JsonRpcProvider("https://mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "ethereum",
          });
        case GOERLI_ID:
          return new JsonRpcProvider("https://goerli.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "goerli",
          });
        case OPTIMISM_MAINNET_ID:
          return new JsonRpcProvider("https://optimism-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "optimism-mainnet",
          });
        case POLYGON_MAINNET_ID:
          return new JsonRpcProvider("https://polygon-mainnet.infura.io/v3/" + Infura_Api_Key, {
            chainId: chainId,
            name: "polygon-mainnet",
          });
        case KAVA_MAINNET_ID:
            return new JsonRpcProvider(
              //"https://evm.kava.io", 
              'https://kava-evm.publicnode.com',
              //KAVA_MAINNET_NODIES_RPC,
              {
                chainId: chainId,
                name: "kava-mainnet",
            });
        case CELO_MAINNET_ID: //wss://forno.celo.org/ws , https://celo.quickestnode.com
            return new JsonRpcProvider(
              `https://celo-mainnet.infura.io/v3/${Infura_Api_Key}`, 
              //'https://celo.drpc.org',
              {
                chainId: chainId,
                name: "celo", //celo-mainnet
            });
        case KAVA_TESTNET_ID:
            return new JsonRpcProvider("https://evm.testnet.kava.io", {
                chainId: chainId,
                name: "kava",
            });
        case LINEA_TESTNET_ID:
          return new JsonRpcProvider(`https://linea-goerli.infura.io/v3/${Infura_Api_Key}`, {
            chainId: chainId,
            name: 'linea-goerli'
          })
        case LINEA_MAINNET_ID:
          return new JsonRpcProvider(`https://rpc.linea.build`, { //https://linea-mainnet.infura.io/v3/${Infura_Api_Key}
            chainId: chainId,
            name: 'linea-mainnet'
          })
        case BASE_MAINNET_CHAIN_ID:
          return new JsonRpcProvider(`https://base.drpc.org`, {
            chainId: chainId,
            name: 'base'
          })
        default:
          return getDefaultProvider();
      }
    }, [chainId]);

    useEffect(() => {
      if (!isSigner || !address || !contractAddress) {
        setActiveSigner(undefined);
        return;
      }

      const fetchSigner = async () => {
        try {
          const _provider = new JsonRpcProvider(KAVA_MAINNET_NODIES_RPC || 'https://data-seed-prebsc-2-s2.binance.org:8545/', {
            chainId: chainId,
            name: 'kava',
          });
          const signer = _provider.getSigner(address);
          setActiveSigner(signer);
        } catch (error) {
          console.error('Error fetching signer:', error);
          setActiveSigner(undefined);
        }
      };

      fetchSigner();
  }, [isSigner, address, chainId, contractAddress]);
  
  return useMemo(() => {
    if (!contractAddress) {
      return new Contract(AddressZero, [], provider);
    }

    try {
      return new Contract(contractAddress, abi, activeSigner || provider);
    } catch (error) {
      console.error('Error creating contract:', error);
      return new Contract(AddressZero, [], provider);
    }
  }, [contractAddress, abi, provider, activeSigner]);
}

export function useActiveStreamContract()  {
    const [activeStreamContract, setActiveStreamContract] = useState<string>("");
    const [activeStreamContractAbi, setActiveStreamContractAbi] = useState<any>();

    const chainId = useChainId()

    useEffect(( ) => {
        if(!chainId){
            return;
        }
        switch(chainId as AjiraPayChainId){
            case BASE_MAINNET_CHAIN_ID:
              setActiveStreamContract(BASE_MAINNET_STREAM_CONTRACT_ADDRESS);
              setActiveStreamContractAbi(BASE_MAINNET_V2_STREAM_CONTRACT_ABI);
              break;
            case ARBITRUM_MAINNET_ID:
                setActiveStreamContract(ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ADDRESS);
                setActiveStreamContractAbi(ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ABI);
                break;
            case KAVA_MAINNET_ID:
                setActiveStreamContract(STREAM_VAULT_ADDRESS_KAVA_MAINNET_V1);
                setActiveStreamContractAbi(KAVA_MAINNET_STREAM_VAULT_V1_ABI)
                break;
            case KAVA_TESTNET_ID:
                setActiveStreamContract(KAVA_EVM_TESTNET_STREAM_VAULT_V5);
                setActiveStreamContractAbi(KAVA_EVM_TESTNET_STREAM_VAULT_V5_CONTRACT_ABI)
                break;
            case POLYGON_MAINNET_ID:
                setActiveStreamContract(POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ADDRESS);
                setActiveStreamContractAbi(POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ABI)
                break;
            case OPTIMISM_MAINNET_ID:
                setActiveStreamContract(STREAM_ADDRESS_OPTIMISM_MAINNET);
                //setActiveStreamContractAbi(OPTIMISM_MAINNET_STREAM_ABI)
                break;
            case ETHEREUM_MAINNET_ID:
                setActiveStreamContract(STREAM_ADDRESS_ETHEREUM_MAINNET);
                //setActiveStreamContractAbi(ETHEREUM_MAINNET_STREAM_ABI)
                break;
            case CELO_MAINNET_ID:
                setActiveStreamContract(CELO_MAINNET_V2_STREAM_CONTRACT_ADDRESS); //
                setActiveStreamContractAbi(CELO_MAINNET_V2_STREAM_CONTRACT_ABI)
                break;
                
            case BSC_TESTNET_ID:
              setActiveStreamContract(STREAM_ADDRESS_BSC_TESTNET_PROXY)
              setActiveStreamContractAbi(BSC_TESTNET_STREAM_IMPLEMENTATION_ABI)
              break;
            case LINEA_TESTNET_ID:
              //v1
              // setActiveStreamContract(LINEA_TESTNET_V1_STREAM_VAULT_ADDRESS)
              // setActiveStreamContractAbi(LINEA_TESTNET_V1_STREAM_VAULT_ABI)

              //v2 migartions
              setActiveStreamContract(LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ABI)

              break;
            case LINEA_MAINNET_ID:
              // setActiveStreamContract(LINEA_MAINNET_V1_STREAM_VAULT_ADDRESS)
              // setActiveStreamContractAbi(LINEA_MAINNET_V1_STREAM_VAULT_ABI)

              //v2
              //LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ADDRESS
              //LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ABI
              setActiveStreamContract(LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ABI)

              break;
            
            case BSC_MAINNET_ID:
              setActiveStreamContract(BSC_MAINNET_V2_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(BSC_MAINNET_V2_STREAM_CONTRACT_ABI)
              break;
            default:
                setActiveStreamContract(STREAM_VAULT_ADDRESS_KAVA_MAINNET_V1);
                //setActiveStreamContractAbi(AJIRA_PAY_STREAM_ABI)
        }
        
    },[chainId, activeStreamContract, setActiveStreamContract, setActiveStreamContractAbi, activeStreamContractAbi])

    return [activeStreamContract, activeStreamContractAbi];
}

export const useActiveStreamContractByChainId = (chainId: number) =>{
    const [activeStreamContract, setActiveStreamContract] = useState<string>("");
    const [activeStreamContractAbi, setActiveStreamContractAbi] = useState<any>();

    useEffect(( ) => {
        if(!chainId){
            return;
        }
        
        switch(chainId as AjiraPayChainId){
            case BASE_MAINNET_CHAIN_ID:
              setActiveStreamContract(BASE_MAINNET_STREAM_CONTRACT_ADDRESS);
              setActiveStreamContractAbi(BASE_MAINNET_V2_STREAM_CONTRACT_ABI);
              break;
            case ARBITRUM_MAINNET_ID:
                setActiveStreamContract(ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ADDRESS);
                setActiveStreamContractAbi(ARBITRUM_ONE_MAINNET_V2_STREAM_CONTRACT_ABI);
                break;
            case KAVA_MAINNET_ID:
                setActiveStreamContract(STREAM_VAULT_ADDRESS_KAVA_MAINNET_V1);
                setActiveStreamContractAbi(KAVA_MAINNET_STREAM_VAULT_V1_ABI)
                break;
            case KAVA_TESTNET_ID:
                setActiveStreamContract(KAVA_EVM_TESTNET_STREAM_VAULT_V5);
                setActiveStreamContractAbi(KAVA_EVM_TESTNET_STREAM_VAULT_V5_CONTRACT_ABI)
                break;
            case POLYGON_MAINNET_ID:
                setActiveStreamContract(POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ADDRESS);
                setActiveStreamContractAbi(POLYGON_POS_MAINNET_V2_STREAM_CONTRACT_ABI)
                break;
            case OPTIMISM_MAINNET_ID:
                setActiveStreamContract(STREAM_ADDRESS_OPTIMISM_MAINNET);
                //setActiveStreamContractAbi(OPTIMISM_MAINNET_STREAM_ABI)
                break;
            case ETHEREUM_MAINNET_ID:
                setActiveStreamContract(STREAM_ADDRESS_ETHEREUM_MAINNET);
                //setActiveStreamContractAbi(ETHEREUM_MAINNET_STREAM_ABI)
                break;
            case CELO_MAINNET_ID:
                setActiveStreamContract(CELO_MAINNET_V2_STREAM_CONTRACT_ADDRESS); //
                setActiveStreamContractAbi(CELO_MAINNET_V2_STREAM_CONTRACT_ABI)
                break;
                
            case BSC_TESTNET_ID:
              setActiveStreamContract(STREAM_ADDRESS_BSC_TESTNET_PROXY)
              setActiveStreamContractAbi(BSC_TESTNET_STREAM_IMPLEMENTATION_ABI)
              break;
            case LINEA_TESTNET_ID:
              //v1
              // setActiveStreamContract(LINEA_TESTNET_V1_STREAM_VAULT_ADDRESS)
              // setActiveStreamContractAbi(LINEA_TESTNET_V1_STREAM_VAULT_ABI)

              //v2 migartions
              setActiveStreamContract(LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(LINEA_GOERLI_MIGRATED_STREAM_CONTRACT_ABI)

              break;
            case LINEA_MAINNET_ID:
              // setActiveStreamContract(LINEA_MAINNET_V1_STREAM_VAULT_ADDRESS)
              // setActiveStreamContractAbi(LINEA_MAINNET_V1_STREAM_VAULT_ABI)

              //v2
              //LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ADDRESS
              //LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ABI
              setActiveStreamContract(LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(LINEA_MAINNET_MIGRATED_STREAM_CONTRACT_ABI)

              break;
            
            case BSC_MAINNET_ID:
              setActiveStreamContract(BSC_MAINNET_V2_STREAM_CONTRACT_ADDRESS)
              setActiveStreamContractAbi(BSC_MAINNET_V2_STREAM_CONTRACT_ABI)
              break;
            default:
                setActiveStreamContract(STREAM_VAULT_ADDRESS_KAVA_MAINNET_V1);
                //setActiveStreamContractAbi(AJIRA_PAY_STREAM_ABI)
        }
        
    },[chainId, activeStreamContract, setActiveStreamContract, setActiveStreamContractAbi, activeStreamContractAbi])

    return [activeStreamContract, activeStreamContractAbi];
}

export const useActiveBatchStreamContractByChainId = (chainId: number) =>{
    const [activeBatchStreamContract, setActiveBatchStreamContract] = useState<string>("");
    const [activeBatchStreamContractAbi, setActiveBatchStreamContractAbi] = useState<any>();

    useEffect(( ) => {
      if(!chainId){
        return;
      }
        
      switch(chainId as AjiraPayChainId){
        case LINEA_MAINNET_ID:
          setActiveBatchStreamContract(LINEA_MAINNET_BATCH_STREAM_V2_CONTRACT_ADDRESS)
          setActiveBatchStreamContractAbi(LINEA_MAINNET_V2_BATCH_STREAM_CONTRACT_ABI)
          break;

        default:
          setActiveBatchStreamContract(LINEA_MAINNET_BATCH_STREAM_V2_CONTRACT_ADDRESS)
          setActiveBatchStreamContractAbi(LINEA_MAINNET_V2_BATCH_STREAM_CONTRACT_ABI)
      }
        
    },[chainId, activeBatchStreamContract, setActiveBatchStreamContract, setActiveBatchStreamContractAbi, activeBatchStreamContractAbi])

    return [activeBatchStreamContract, activeBatchStreamContractAbi];
}

export function useContractWrite(abi: ContractInterface, contractAddress?: string): Contract {
    const chainId  = useChainId()

    const signer: BaseProvider = useMemo(() => {
    
      switch (chainId) {
        case ARBITRUM_MAINNET_ID:
            return new BaseProvider('mainnet')
        case AVALANCHE_MAINNET_ID:
         
        case BSC_MAINNET_ID:
         
        case ETHEREUM_MAINNET_ID:
         
        case GOERLI_ID:
          
        case OPTIMISM_MAINNET_ID:
          
        case POLYGON_MAINNET_ID:
         
        case KAVA_MAINNET_ID:
           
        case CELO_MAINNET_ID:
           
        case KAVA_TESTNET_ID:
           
        default:
          return getDefaultProvider();
      }
    }, [chainId]);
  
    return useMemo(() => {
      if (!contractAddress) {
        return new Contract(AddressZero, [], signer);
      }

      return new Contract(contractAddress, abi, signer);
    }, [abi, contractAddress, signer]);
}