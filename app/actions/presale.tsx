"use server"

import { BigNumber } from "@ethersproject/bignumber";

const baseURL = process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL;
const apiKey = process.env.STREAM_BACKEND_API_KEY;

interface PresalePhaseProps{
    price: BigNumber;
    allocation: BigNumber;
    totalTokensSold: BigNumber;
    percentageBonus: number;
    totalDuration: BigNumber;
    startTime: string;
    isActive: boolean;
}

interface ApiResponse {
    data?: PresalePhaseProps;
} 

const headers =  {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
    }

export const getPresalePhaseDetails = async(
    phaseId: number
) =>{
    try{
        const endpoint = `${baseURL}/presale/phase/${phaseId}/info`;

        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        })

         if(!response.ok){
            console.log(response.status);
        }

        const phaseInfo: ApiResponse = await response.json();
        return phaseInfo
    }catch(error){
        console.log(error);
    }
}