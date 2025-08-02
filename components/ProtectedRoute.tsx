"use client"

import { signOut, useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { WalletConnectButton } from './WalletConnectButton';
import { Particles } from './Particles';
import { useAccount, useDisconnect } from 'wagmi';
import { useAccountModal, useChainModal } from '@rainbow-me/rainbowkit';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({ children, redirectTo }: ProtectedRouteProps) {
  const { data: session, status } = useSession();
  const [isClient, setIsClient] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const { isConnected, address: userAddress } = useAccount();
  const { disconnect } = useDisconnect();
  const { chainModalOpen, openChainModal } = useChainModal();
  const { openAccountModal, accountModalOpen } = useAccountModal();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const validateSession = async () => {
      if (!isClient || status === "loading") {
        return;
      }

      setIsValidating(true);

      try {
        if (session?.address && userAddress && isConnected) {
          const sessionAddress = session.address.toLowerCase();
          const currentAddress = userAddress.toLowerCase();
          
          if (sessionAddress !== currentAddress) {
            
            disconnect();
            signOut({ redirect: false });
            
            setIsValidating(false);
            return;
          }
        }

        if (session?.address && !isConnected) {
          await signOut({ redirect: false });
          setIsValidating(false);
          return;
        }

        if (session?.address && redirectTo && isConnected && userAddress) {
          const sessionAddress = session.address.toLowerCase();
          const currentAddress = userAddress.toLowerCase();
          
          if (sessionAddress === currentAddress) {
            window.location.href = redirectTo;
            return;
          }
        }

        // Handle case where wallet is connected but no session
        if (isConnected && userAddress && !session?.address) {
          //console.log('Wallet connected but no valid session');
        }

      } catch (error) {
        console.error('Session validation error:', error);
      }

      setIsValidating(false);
    };

    validateSession();
  }, [session, userAddress, isConnected, isClient, status, redirectTo, disconnect]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = async (accounts: string[]) => {
        if (accounts.length === 0) {
          // Wallet disconnected
          if (session?.address) {
            await signOut({ redirect: false });
          }
        } else if (session?.address) {
          const newAddress = accounts[0].toLowerCase();
          const sessionAddress = session.address.toLowerCase();
          
          if (newAddress !== sessionAddress) {
            await signOut({ redirect: false });
          }
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, [session]);

  if (!isClient || status === "loading" || isValidating) {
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
              {status === "loading" ? "Loading Your Dashboard" : "Validating Session"}
            </h2>
            <p className="text-gray-400 text-sm">
              {status === "loading" ? "Hang in tight, redirecting you shortly..." : "Verifying wallet connection..."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (session?.address && isConnected && userAddress) {
    const sessionAddress = session.address.toLowerCase();
    const currentAddress = userAddress.toLowerCase();
    
    if (sessionAddress === currentAddress) {
      return <>{children}</>;
    }
  }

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
          <div className="mb-8 space-y-4 text-left">
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Stream payments in real-time, no delays</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Receive your freelancing or gig income in crypto globally, watch it happen in real-time</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Make cross-border payments with USD backed stablecoins, in real-time</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Seamlessly manage token distributions for your onchain team, friends and self.</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Earn passive income with $AJP staking</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Get rewarded for every friend you invite</span>
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Your funds stay secure, always in your control</span>
            </div>
          </div>
          
          {/* Connect Button */}
          <div className="space-y-4">
            <div className="w-full">
                <WalletConnectButton />
            </div>
            
            <p className="text-xs text-gray-500">
              By connecting, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
        
        {/* Bottom text */}
        <p className="text-center text-sm text-gray-500 mt-6">
          New to Web3? 
          <a href="#" className="text-pink-400 hover:text-pink-300 hover:underline ml-1 transition-colors">
            Learn about wallets
          </a>
        </p>
      </div>
    </div>
  );
}