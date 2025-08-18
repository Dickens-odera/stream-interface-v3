'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import {WalletConnectButtonEnhanced} from "@/components/WalletConnectButtonEnhanced"
import { Particles } from './Particles';

interface AuthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  redirectTo?: string;
}

function LoadingScreen({ text, subText }: { text: string; subText: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      <Particles />
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative mb-6">
          <div className="w-16 h-16 border-4 border-gray-800 border-t-purple-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-orange-500 rounded-full animate-spin animate-reverse opacity-60"></div>
        </div>
        
        <div className="text-center">
          <h2 className="text-xl font-semibold bg-gradient-primary bg-clip-text text-transparent mb-2">
            {text}
          </h2>
          <p className="text-gray-400 text-sm">
            {subText}
          </p>
        </div>
      </div>
    </div>
  );
}

function FeaturesList() {
  const features = [
    "Stream payments in real-time, no delays",
    "Receive your freelancing or gig income in crypto globally, watch it happen in real-time",
    "Make cross-border payments with USD backed stablecoins, in real-time",
    "Seamlessly manage token distributions for your onchain team, friends and self.",
    "Earn passive income with $AJP staking",
    "Get rewarded for every friend you invite",
    "Your funds stay secure, always in your control"
  ];

  return (
    <div className="mb-8 space-y-4 text-left">
      {features.map((feature, index) => (
        <div key={index} className="flex items-center text-sm text-gray-300">
          <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          <span>{feature}</span>
        </div>
      ))}
    </div>
  );
}

function AuthScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      <Particles />
      
      <div className="relative z-10 max-w-lg w-full mx-auto p-6">
        <div className="bg-gray-900/40 backdrop-blur-xl border border-gray-800/50 rounded-2xl shadow-2xl p-8 text-center">
          
          <div className="relative mb-8">
            <div className="w-20 h-20 bg-gradient-primary bg-clip-text text-transparent rounded-full flex items-center justify-center mx-auto shadow-lg shadow-pink-500/25">
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
                />
              </svg>
            </div>
            <div className="absolute inset-0 w-20 h-20 bg-gradient-primary bg-clip-text text-transparent rounded-full mx-auto animate-ping opacity-20"></div>
          </div>
          
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
              Connect Your Wallet
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed">
              Please connect your wallet to seamlessly manage your payments dashboard and other features.
            </p>
          </div>
          
          {/* Features list */}
          <FeaturesList />
          
          {/* Connect Button */}
          <div className="space-y-4">
            <div className="w-full">
                {/* <WalletConnectButton /> */}
                <WalletConnectButtonEnhanced />
            </div>
            
            <p className="text-xs text-gray-500">
              By connecting, you agree to our <a href="https://docs.ajirapay.finance/legal/terms-of-use" target='_blank' className='bg-gradient-primary bg-clip-text text-transparent'>Terms of Service</a> and <a href="https://docs.ajirapay.finance/legal/terms-of-use" target="_blank" className="bg-gradient-primary bg-clip-text text-transparent">Privacy Policy</a>
            </p>
          </div>
        </div>
        
        {/* Bottom text */}
        <p className="text-center text-sm text-gray-500 mt-6">
          New to Web3? 
          <a href="https://www.binance.com/en/square/post/24844204870082" target='_blank' className="text-pink-400 hover:text-pink-300 hover:underline ml-1 transition-colors">
            Learn about wallets
          </a>
        </p>
      </div>
    </div>
  );
}

export function AuthGuard({ 
  children, 
  fallback, 
  redirectTo = '' 
}: AuthGuardProps) {
  const { isAuthenticated, isLoading, isConnected } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  if (isLoading) {
    return <LoadingScreen 
      text="Loading Your Dashboard" 
      subText="Hang in tight, redirecting you shortly..." 
    />;
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return <>{children}</>;
}