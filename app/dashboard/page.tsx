import DashboardHome from "@/components/DashboardHome";
import { Suspense } from "react";

export default function Page(){
  return (
   <Suspense>
      <DashboardHome />
   </Suspense>
  )
}