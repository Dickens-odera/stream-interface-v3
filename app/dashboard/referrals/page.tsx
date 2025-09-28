"use client"
import UserReferralProgram from "@/components/UserReferralProgram";
import UserReferralWithOverlay from "@/components/UserReferralWithOverlay";
import UserReferralProgramWithPagination from "@/components/UserReferralProgramWithPagination"
import { Suspense } from "react";

export default function Page(){
  return (
    <Suspense>
      <UserReferralProgramWithPagination />
    </Suspense>
  )
}