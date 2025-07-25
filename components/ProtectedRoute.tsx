"use client"

import { useAccount } from 'wagmi';
import { WalletConnectButton } from './WalletConnectButton';
import { Particles } from './Particles';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isConnected } = useAccount();

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
        <Particles />
        
        <div className="relative z-10 max-w-md w-full mx-auto p-8">
          <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
              Connect Your Wallet
            </h1>
            
            <p className="text-muted-foreground mb-6">
              Please connect your wallet to access the Ajira Pay dashboard and start streaming tokens.
            </p>
            
            <WalletConnectButton />
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}