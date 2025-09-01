"use server"

import { StreamApiData, StreamInfoData } from "@/helpers/stream";

interface StreamCompletionData {
  txHash: string;
  fromAddress: string;
  toAddress: string;
  amount: number;
  tokenAddress: string;
  chainId: number;
  streamStartTime: number;
  streamStopTime: number;
}

interface ApiResponse {
    data?: StreamApiData[];
} 

const baseUrl = process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL;
const apiKey = process.env.STREAM_BACKEND_API_KEY;
const appURL = process.env.NEXT_PUBLIC_APP_URL;

const headers = {
    "Accept": "application/json",
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`,
}

export const fetchStreamsFromApiByChain = async(
    address: string, 
    chainId: number, 
    flowType: "incoming" | "outgoing"
): Promise<StreamApiData[]> => {
    if (!address?.trim() || !chainId || chainId <= 0) {
        return [];
    }

    if (!['incoming', 'outgoing'].includes(flowType)) {
        return [];
    }

    if (!baseUrl || !apiKey) {
        console.error('Missing required environment variables');
        return [];
    }

    const userType = flowType === "incoming" ? "recipient" : "sender";
    const endpoint = `${baseUrl}/streams/${flowType}?${userType}=${encodeURIComponent(address)}&chain=${chainId}`;

    try {
        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        });

        if (response.ok) {
            const responseData: ApiResponse = await response.json();
            return responseData?.data || [];
        } else {
            console.warn(`API request failed for chain ${chainId}: ${response.status}`);
            return [];
        }

    } catch (error) {
        console.error(`Error fetching streams for chain ${chainId}:`, error);
        return [];
    }
};

export const fetchStreamsFromApiByChains = async(
    address: string, 
    chainIds: number[], 
    flowType: "incoming" | "outgoing"
): Promise<StreamApiData[]> => {
    if (!address || !chainIds?.length) {
        return [];
    }

    const apiKey = process.env.STREAM_BACKEND_API_KEY!;
    
    if (!apiKey || !baseUrl) {
        return [];
    }

    const userType = flowType === "incoming" ? "recipient" : "sender";

    const fetchSingleChain = async (chainId: number): Promise<StreamApiData[]> => {
        try {
            const endpoint = `${baseUrl}/streams/${flowType}?${userType}=${address}&chain=${chainId}`;
            
            const response = await fetch(endpoint, {
                method: "GET",
                headers: headers
            });

            if (response.ok) {
                const data = await response.json();
                return data?.data || [];
            } else {
                console.warn(`Failed to fetch data for chain ${chainId}:`, response.status);
                return [];
            }
        } catch (error) {
            console.error(`Error fetching data for chain ${chainId}:`, error);
            return [];
        }
    };

    try {
        const results = await Promise.all(
            chainIds.map(chainId => fetchSingleChain(chainId))
        );

        return results.flat();

    } catch (error) {
        console.error(error);
        return [];
    }
};

export const getSingleStreamApiData = async(
    streamId: number,
    chainId: number,
    userAddress: string
):Promise<StreamInfoData|{}>=>{

    if(!streamId || !chainId || !userAddress) return {};

    const endpoint = `${baseUrl}/stream/${streamId}/details?user=${userAddress}&chain=${chainId}`

    let streamDetails = {}

    try{
        await fetch(endpoint, {
            method: "GET",
            headers: headers
        }).then(async(response) =>{
            if(!response.ok){
                throw new Error('Error fetching API data');
            }
            if(response.status === 200){
                const data = await response.json() 
                streamDetails = data['data']
            }
        }).catch((error) =>{
            console.error(error)
            return {}
        })
    
        return streamDetails;
    }catch(error: any){
        console.error(error);
        return {}
    }
}


export const handleStreamCompletion = async (streamData: StreamCompletionData) => {
    try {
        const response = await fetch(`${appURL}/api/streams/completed`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            streamId: `${streamData.chainId}-${streamData.txHash}`,
            amount: streamData.amount,
            fromAddress: streamData.fromAddress,
            toAddress: streamData.toAddress,
            tokenAddress: streamData.tokenAddress,
            txHash: streamData.txHash,
            chainId: streamData.chainId,
            timestamp: Date.now(),
            startTime: streamData.streamStartTime,
            endTime: streamData.streamStopTime,
          }),
        });

        if (!response.ok) {
          console.error('Failed to track stream for referral system');
        } else {
          const result = await response.json();
          
          if (result.referralEarning) {
            // toast({
            //   title: "Referral Bonus!",
            //   description: `Someone you referred earned you ${result.referralEarning.commissionAmount} tokens!`,
            //   variant: "default"
            // });
          }
        }
      } catch (error) {
        console.error('Error tracking stream completion:', error);
      }
    };