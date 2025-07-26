'use client'

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Particles } from "./Particles";
import { WalletConnectButton } from './WalletConnectButton';
import { WalletConnectButtonAuth } from "./WalletConnectButtonAuth";
import { WalletConnectButtonAuthImprovised } from "./WalletConnectButtonAuthImprovised";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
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
              {/* <WalletConnectButtonAuth /> */}
              {/* <WalletConnectButtonAuthImprovised /> */}
            </div>
          </header>

          {/* Main content */}
          <main className="flex-1 p-6 relative z-10">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}