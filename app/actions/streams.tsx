"use server"

import { StreamApiData } from "@/helpers/stream";
interface ApiResponse {
    data?: StreamApiData[];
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

    const baseUrl = process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL;
    const apiKey = process.env.STREAM_BACKEND_API_KEY;

    if (!baseUrl || !apiKey) {
        console.error('Missing required environment variables');
        return [];
    }

    const userType = flowType === "incoming" ? "recipient" : "sender";
    const endpoint = `${baseUrl}/streams/${flowType}?${userType}=${encodeURIComponent(address)}&chain=${chainId}`;

    try {
        const response = await fetch(endpoint, {
            method: "GET",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`,
            }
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
    const baseUrl = process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL!;
    
    if (!apiKey || !baseUrl) {
        return [];
    }

    const userType = flowType === "incoming" ? "recipient" : "sender";

    const fetchSingleChain = async (chainId: number): Promise<StreamApiData[]> => {
        try {
            const endpoint = `${baseUrl}/streams/${flowType}?${userType}=${address}&chain=${chainId}`;
            
            const response = await fetch(endpoint, {
                method: "GET",
                headers: {
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                }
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