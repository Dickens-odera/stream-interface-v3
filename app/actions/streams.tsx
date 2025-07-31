"use server"

import { StreamApiData } from "@/helpers/stream";

export const fetchStreamsFromApiByChain = async(
    address: string, 
    chainId: number, 
    flowType: "incoming" | "outgoing"
)=>{
    let streamData: StreamApiData[] = []
    
    try{
        let userType;

        switch(flowType){
            case "incoming":
                userType = "recipient";
                break;

            case "outgoing":
                userType = "sender";
                break;
        }

        if(!address || !chainId) return [];

        const endpoint = `${process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL!}/streams/${flowType}?${userType}=${address}&chain=${chainId}`;
        
        const apiKey = process.env.STREAM_BACKEND_API_KEY!;

        if(!endpoint || !apiKey) return [];
        
        await fetch(endpoint, {
            method: "GET",
            headers:{
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            }
        }).then(async(response) =>{
            if(response.ok){
                const data = await response.json()
                streamData = data['data']
            }
        }).catch((error) =>{
            console.log(error)
            return []
        })
        return streamData;
    }catch(error){
        console.log(error)
        return []
    }
}