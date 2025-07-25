'use client'

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Particles } from "@/components/Particles";
import { WalletConnectButton } from '@/components/WalletConnectButton';
import { WagmiProvider } from 'wagmi';
import { config } from "@/lib/wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { RainbowKitSiweNextAuthProvider } from '@rainbow-me/rainbowkit-siwe-next-auth';
import { SessionProvider } from 'next-auth/react';
import type { Session } from 'next-auth';
import dynamic from 'next/dynamic';


//const WalletConnectButton = dynamic(() => import('@/components/WalletConnectButton'),{ ssr: false });

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const queryClient = new QueryClient();
 
export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider 
            theme={darkTheme({
              accentColor: '#7b3fe4',
              accentColorForeground: 'white',
              borderRadius: 'small',
              fontStack: 'system',
              overlayBlur: 'small',
          })}
          //  theme={darkTheme({
          //     ...darkTheme.accentColors.orange,
          // })}
        >
          <TooltipProvider>
            <Toaster />
            <Sonner />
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
                  </div>
                </header>

                {/* Main content */}
                <main className="flex-1 p-6 relative z-10">
                  {children}
                </main>
              </div>
            </div>
          </SidebarProvider>
          </TooltipProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}