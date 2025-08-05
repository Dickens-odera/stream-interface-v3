'use client';

import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAuth } from '@/hooks/use-auth';
import { useSiweSignIn } from '@/hooks/useSiweSignIn';

interface SiweButtonProps {
  className?: string;
  onSignInSuccess?: () => void;
  showUserInfo?: boolean;
}

export function SiweButton({ 
  className = '', 
  onSignInSuccess,
  showUserInfo = true 
}: SiweButtonProps) {
  const { isAuthenticated, isConnected, address, ens, signOut } = useAuth();
  const { isLoading, error, signInWithEthereum, clearError } = useSiweSignIn();

  const handleSignIn = async () => {
    const result = await signInWithEthereum();
    if (result.success && onSignInSuccess) {
      onSignInSuccess();
    }
  };

  // Show connect button if wallet not connected
  if (!isConnected) {
    return (
      <div className={className}>
        <ConnectButton />
      </div>
    );
  }

  // Show authenticated state
  if (isAuthenticated && address) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        {showUserInfo && (
          <>
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {address.slice(2, 4).toUpperCase()}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">
                {ens || `${address.slice(0, 6)}...${address.slice(-4)}`}
              </span>
              <span className="text-xs text-green-600">✓ Authenticated</span>
            </div>
          </>
        )}
        <button
          onClick={signOut}
          className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          Sign Out
        </button>
      </div>
    );
  }

  // Show sign-in state
  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <button
        onClick={handleSignIn}
        disabled={isLoading}
        className="px-6 py-3 text-white bg-blue-600 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Signing you In...
          </>
        ) : (
          'Sign In with Ethereum'
        )}
      </button>
      
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg max-w-sm">
          <span className="text-red-600 text-sm">{error}</span>
          <button
            onClick={clearError}
            className="text-red-500 hover:text-red-700 text-sm underline flex-shrink-0"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}