'use client';

import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAuth } from '@/hooks/use-auth';
import { useSiweSignIn } from '@/hooks/useSiweSignIn';

export function WalletConnectButtonEnhanced() {
  const { isAuthenticated, isConnected } = useAuth();
  const { isLoading, error, signInWithEthereum, clearError } = useSiweSignIn();

  const handleSignIn = async () => {
    const result = await signInWithEthereum();
  };

  // If not connected, show RainbowKit connect button
  if (!isConnected) {
    return (
      <div className="w-full">
        <ConnectButton.Custom>
          {({
            account,
            chain,
            openAccountModal,
            openChainModal,
            openConnectModal,
            authenticationStatus,
            mounted,
          }) => {
            const ready = mounted && authenticationStatus !== 'loading';
            const connected =
              ready &&
              account &&
              chain &&
              (!authenticationStatus ||
                authenticationStatus === 'authenticated');

            return (
              <div
                {...(!ready && {
                  'aria-hidden': true,
                  style: {
                    opacity: 0,
                    pointerEvents: 'none',
                    userSelect: 'none',
                  },
                })}
              >
                {(() => {
                  if (!connected) {
                    return (
                      <button
                        onClick={openConnectModal}
                        type="button"
                        className="w-full bg-gradient-primary text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
                      >
                        Connect Wallet
                      </button>
                    );
                  }

                  return (
                    <div className="flex gap-2">
                      <button
                        onClick={openChainModal}
                        style={{ display: 'flex', alignItems: 'center' }}
                        type="button"
                        className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                      >
                        {chain.hasIcon && (
                          <div
                            style={{
                              background: chain.iconBackground,
                              width: 16,
                              height: 16,
                              borderRadius: 999,
                              overflow: 'hidden',
                              marginRight: 8,
                            }}
                          >
                            {chain.iconUrl && (
                              <img
                                alt={chain.name ?? 'Chain icon'}
                                src={chain.iconUrl}
                                style={{ width: 16, height: 16 }}
                              />
                            )}
                          </div>
                        )}
                        {chain.name}
                      </button>
                      <button
                        onClick={openAccountModal}
                        type="button"
                        className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
                      >
                        {account.displayName}
                      </button>
                    </div>
                  );
                })()}
              </div>
            );
          }}
        </ConnectButton.Custom>
      </div>
    );
  }

  // If connected but not authenticated, show sign-in button
  if (!isAuthenticated) {
    return (
      <div className="w-full space-y-4">
        <button
          onClick={handleSignIn}
          disabled={isLoading}
          className="w-full bg-gradient-primary disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Signing In...
            </>
          ) : (
            'Sign In with Ethereum'
          )}
        </button>
        
        {error && (
          <div className="flex items-center justify-between p-3 bg-red-900/30 border border-red-500/30 rounded-lg">
            <span className="text-red-400 text-sm">{error}</span>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-300 text-sm font-medium"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    );
  }

  // If authenticated, this shouldn't normally be shown, 
  // but just in case, show the regular connect button
  return <ConnectButton />;
}