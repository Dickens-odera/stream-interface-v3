"use client"
import UserReferralProgram from "@/components/UserReferralProgram";
import UserReferralWithOverlay from "@/components/UserReferralWithOverlay";
import UserReferralProgramWithPagination from "@/components/UserReferralProgramWithPagination"

export default function Page(){
  return (
    <>
      {/* <UserReferralProgram /> */}
      <UserReferralProgramWithPagination />
    </>
  )
}