"use server"

export const fetchStreamsFromApiByChain = async(
    address: string, 
    chainId: number, 
    flowType: "incoming" | "outgoing"
)=>{
    try{
        const endpoint = `${process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL!}/streams/${flowType}`;
        const apiKey = process.env.STREAM_BACKEND_API_KEY!;

        if(!endpoint || !apiKey) return;

        let payload = {}

        switch(flowType){
            case "incoming":
                payload = {
                    "recipient": address as `0x${string}`,
                    "chain": chainId 
                }
                break;

            case "outgoing":
                payload = {
                    "sender": address as `0x${string}`,
                    "chain": chainId 
                }
                break;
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