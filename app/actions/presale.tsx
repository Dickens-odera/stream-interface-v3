"use server"

import { BigNumber } from "@ethersproject/bignumber";
import { isAddress } from "ethers"

const baseURL = process.env.NEXT_PUBLIC_STREAM_BACKEND_BASE_API_URL;
const apiKey = process.env.STREAM_BACKEND_API_KEY;

interface PresalePhaseProps{
    price: number;
    allocation: BigNumber;
    totalTokensSold: BigNumber;
    percentageBonus: number;
    totalDuration: BigNumber;
    startTime: string;
    isActive: boolean;
    progress: number;
    totalContributors: number;
    totalUSDRaised: BigNumber;
}

interface ApiResponse {
    data?: PresalePhaseProps;
} 

export interface PresalePhaseWithDataProps{
    phaseId: number;
    price: number;
    allocation: BigNumber;
    totalTokensSold: BigNumber;
    percentageBonus: number;
    totalDuration: BigNumber;
    startTime: string;
    isActive: boolean;
    progress: number;
    name: string;
    totalContributors: number;
    totalUSDRaised: BigNumber;
}

interface PresalePhaseWithDataApiResponse {
    data?: PresalePhaseWithDataProps;
} 

interface PresaleStatProps{
    totalUsdRaised: BigNumber;
    totalEthRaised: BigNumber;
    totalUsdcRaised: BigNumber;
    totalUsdtRaised: BigNumber,
    totalTokensSold: BigNumber,
    totalBonusTokens: BigNumber;
    totalContributors: number;
    currentPhaseId:  number;
    currentPhaseInfo: PresalePhaseProps
}

interface PresaleStatsApiResponse {
    data?: PresaleStatProps
}

interface PresaleBuyerPosition{
    totalUsdContributed: BigNumber;
    totalEthContributed: BigNumber;
    totalUsdcContributed: BigNumber;
    totalUsdtContributed: BigNumber;
    totalTokensBought: BigNumber;
    totalTokenBonuses: BigNumber;
    totalTokensClaimed: BigNumber;
    isWhitelisted: boolean
}

export interface PresaleBuyerPositionApiResponse{
    data?: PresaleBuyerPosition
}
export interface CurrentPresalePhaseData{
    phaseId: number;
    price: BigNumber;
    allocation: BigNumber;
    totalTokensSold: BigNumber;
    percentageBonus: BigNumber;
    isActive: boolean;
    progress: number;
    totalContributors: number;
    totalUSDRaised: BigNumber;
    name: string;
    endTime: BigNumber;
}

export interface CurrentPresalePhaseApiResponse{
    data?: CurrentPresalePhaseData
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

export const getPresaleStats = async() =>{
    try{
        const endpoint = `${baseURL}/presale/stats`;

        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        })

         if(!response.ok){
            console.log(response.status);
        }

        const stats: PresaleStatsApiResponse = await response.json();
        return stats
    }catch(error){
        console.log(error);
    }
}

export  const getUserPresalePosition = async(user: string) =>{
    if(!isAddress(user)) return;

    try{
        const endpoint = `${baseURL}/presale/buyer/${user}/position`;

        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        })

         if(!response.ok){
            console.log(response.status);
        }

        const position: PresaleBuyerPositionApiResponse = await response.json();
        return position
    }catch(error){
        console.error(error)
    }
}

export const getPresalePhasesWithData = async() =>{
    try{
        const endpoint = `${baseURL}/presale/phases`;

        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        })

         if(!response.ok){
            console.log(response.status);
        }

        const result = await response.json()
        const data: PresalePhaseWithDataProps[] = result['data']
        //console.log(data)
        return data  
    }catch(error){
        console.error(error)
    }
}

export const getCurrentPresalePhase = async() =>{
    try{
        const endpoint = `${baseURL}/presale/phases/current`;

        const response = await fetch(endpoint, {
            method: "GET",
            headers: headers
        })

         if(!response.ok){
            console.log(response.status);
        }

        const phaseInfo: CurrentPresalePhaseApiResponse = await response.json();
        return phaseInfo
    }catch(error){
        console.log(error);
    }
}