'use client';

import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { RainbowKitSiweNextAuthProvider, GetSiweMessageOptions } from '@rainbow-me/rainbowkit-siwe-next-auth';
import { SessionProvider } from 'next-auth/react';
import { config } from '@/lib/wagmi';
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import '@rainbow-me/rainbowkit/styles.css';

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {  
  const getSiweMessageOptions: GetSiweMessageOptions = () => ({
    statement: `🚀 Welcome to Ajira Pay!

        By signing this message, you are:
        - Verifying ownership of your wallet
        - Agreeing to Ajira Pay's Terms of Service
        - Enabling secure access to your dashboard

        This signature is completely free and keeps your funds secure.`,
          
      expirationTime: new Date(new Date().getTime() + 300000), // 5 minutes
          
      resources: [
        'https://docs.ajirapay.finance/legal'
      ],
  });

  return (
    <WagmiProvider config={config}>
      <SessionProvider refetchInterval={0}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitSiweNextAuthProvider
            //getSiweMessageOptions={getSiweMessageOptions}
          >
            <RainbowKitProvider
                theme={darkTheme({
                    accentColor: '#7b3fe4',
                    accentColorForeground: 'white',
                    borderRadius: 'small',
                    fontStack: 'system',
                    overlayBlur: 'small',
            })}
            >
                <TooltipProvider>
                    <Toaster />
                    <Sonner />
                     {children}
                </TooltipProvider>
            </RainbowKitProvider>
          </RainbowKitSiweNextAuthProvider>
        </QueryClientProvider>
      </SessionProvider>
    </WagmiProvider>
  );
}