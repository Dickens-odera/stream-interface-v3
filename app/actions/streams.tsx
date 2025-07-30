"use server"

export const fetchIncomingStreamsByChain = async(address: string, chainId: number)=>{
    try{
        const endpoint = `${process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL!}/streams/incoming`;
        const apiKey = process.env.STREAM_BACKEND_API_KEY!;

        if(!endpoint || !apiKey) return;

        const payload = {
            "sender": address as `0x${string}`,
            "chain": chainId
        }
        
        await fetch(endpoint, {
            method: "GET",
            headers:{
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify(payload)
        }).then(async(response) =>{
            const data = await response.json()
            return data['data']
        }).catch((error) =>{
            console.log(error)
        })
    }catch(error){
        console.log(error)
    }
}

export const fetchOutgoingStreams = () =>{

}

export const fetchStreamDetail = () =>{

}

export const fetchOutgoingStreamsByChain = (chainId: number) =>{

}