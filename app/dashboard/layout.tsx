'use client'

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Particles } from "@/components/Particles";
import { WalletConnectButton } from '@/components/WalletConnectButton';
import { Providers } from "../providers";
import { WalletConnectButtonAuth } from "@/components/WalletConnectButtonAuth";
import { WalletConnectButtonAuthImprovised } from "@/components/WalletConnectButtonAuthImprovised";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AuthGuard } from "@/components/AuthGuard"
import {AuthGuardWithOverlay} from "@/components/AuthGuardWithOverlay"

interface DashboardLayoutProps {
  children: React.ReactNode; 
}
 
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
      <Providers>
        {/* <ProtectedRoute> */}
        {/* <AuthGuard> */}
        <AuthGuardWithOverlay>
          <SidebarProvider>
            <div className="min-h-screen flex w-full bg-background relative overflow-hidden">
              {/* Cosmic background particles */}
              <Particles />
              
              {/* Sidebar */}
              <AppSidebar />

              {/* Main content area */}
              <div className="flex-1 flex flex-col">
                {/* Header with trigger */}
                <header className="h-16 border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center px-6">
                  <SidebarTrigger className="mr-4" />
                  <div className="flex-1">
                    <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                      Dashboard
                    </h1>
                  </div>
                  
                  {/* Wallet connection */}
                  <div className="flex items-center gap-4">
                    <WalletConnectButton />
                    {/* <WalletConnectButtonAuthImprovised/> */}
                    {/* <WalletConnectButtonAuth/> */}
                  </div>
                </header>

                {/* Main content */}
                <main className="flex-1 p-6 relative z-10">
                  {children}
                </main>
              </div>
            </div>
          </SidebarProvider>
        {/* </ProtectedRoute> */}
        {/* </AuthGuard> */}
        </AuthGuardWithOverlay>
  </Providers>

  );
}