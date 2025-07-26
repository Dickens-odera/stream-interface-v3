"use client"

import { useState, useEffect } from "react";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { TermsOfServiceDialog } from "./TermsOfServiceDialog";
import { useAccount, useDisconnect } from "wagmi";
import { useSession, signOut } from 'next-auth/react';

export function WalletConnectButtonAuthImprovised() {
  const [showTerms, setShowTerms] = useState(false);
  const [pendingConnection, setPendingConnection] = useState(false);
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { data: session, status } = useSession();

  // Check if user has agreed to terms
  const hasAgreedToTerms = (userAddress: string) => {
    try {
      return localStorage.getItem(`terms_agreed_${userAddress}`) === 'true';
    } catch {
      return false;
    }
  };

  const handleTermsAccept = () => {
    setShowTerms(false);
    setPendingConnection(false);
    // Store terms acceptance
    if (address) {
      try {
        localStorage.setItem(`terms_agreed_${address}`, 'true');
      } catch (error) {
        console.warn('Could not save terms acceptance to localStorage');
      }
    }
  };

  const handleTermsDecline = () => {
    setShowTerms(false);
    setPendingConnection(false);
    // Disconnect wallet and sign out of auth session
    disconnect();
    if (session) {
      signOut();
    }
  };

  // Check for terms AFTER successful authentication
  useEffect(() => {
    // Only show terms after user is authenticated (has signed message) AND session is established
    if (isConnected && address && session && status === 'authenticated' && !pendingConnection && !showTerms) {
      const shouldShowTerms = !hasAgreedToTerms(address);
      if (shouldShowTerms) {
        setShowTerms(true);
        setPendingConnection(true);
      }
    }
  }, [isConnected, address, session, status, pendingConnection, showTerms]);

  const handleSignOut = () => {
    disconnect();
    if (session) {
      signOut();
    }
  };

  return (
    <>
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
          const ready = mounted;
          const walletConnected = ready && account && chain;
          
          // Only disable modal interactions when terms dialog is actively showing
          const handleChainModal = () => {
            if (!showTerms || !pendingConnection) openChainModal();
          };
          
          const handleAccountModal = () => {
            if (!showTerms || !pendingConnection) openAccountModal();
          };

          // Check if we're in the authentication flow but not yet fully authenticated
          const isInAuthFlow = walletConnected && authenticationStatus !== 'authenticated';

          return (
            <div
              {...(!ready && {
                'aria-hidden': true,
                'style': {
                  opacity: 0,
                  pointerEvents: 'none',
                  userSelect: 'none',
                },
              })}
            >
              {(() => {
                // First check if wallet is connected at all
                if (!walletConnected) {
                  return (
                    <button 
                      onClick={openConnectModal} 
                      type="button"
                      className="bg-gradient-primary hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover:shadow-glow"
                    >
                      Connect Wallet
                    </button>
                  );
                }

                // Check for wrong network
                if (chain?.unsupported) {
                  return (
                    <button 
                      onClick={handleChainModal} 
                      type="button"
                      className="bg-destructive hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300"
                    >
                      Wrong network
                    </button>
                  );
                }

                // Now check authentication status
                if (authenticationStatus === 'loading') {
                  return (
                    <div className="flex gap-3">
                      <button
                        onClick={handleChainModal}
                        className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2"
                        type="button"
                      >
                        {chain?.hasIcon && (
                          <div className="w-4 h-4">
                            {chain.iconUrl && (
                              <img
                                alt={chain.name ?? 'Chain icon'}
                                src={chain.iconUrl}
                                className="w-4 h-4"
                              />
                            )}
                          </div>
                        )}
                        {chain?.name}
                      </button>

                      <button 
                        disabled
                        className="bg-gradient-primary/50 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 cursor-not-allowed"
                      >
                        Signing...
                      </button>
                    </div>
                  );
                }

                if (authenticationStatus === 'unauthenticated') {
                  return (
                    <div className="flex gap-3">
                      <button
                        onClick={handleChainModal}
                        className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2"
                        type="button"
                      >
                        {chain?.hasIcon && (
                          <div className="w-4 h-4">
                            {chain.iconUrl && (
                              <img
                                alt={chain.name ?? 'Chain icon'}
                                src={chain.iconUrl}
                                className="w-4 h-4"
                              />
                            )}
                          </div>
                        )}
                        {chain?.name}
                      </button>

                      <button 
                        onClick={handleAccountModal} 
                        type="button"
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        Sign Message
                      </button>
                    </div>
                  );
                }

                // Show different UI when terms dialog is active
                if (showTerms && pendingConnection) {
                  return (
                    <div className="flex gap-3">
                      <button
                        onClick={handleChainModal}
                        className="bg-muted/20 opacity-50 cursor-not-allowed backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2"
                        type="button"
                        disabled={true}
                      >
                        {chain?.hasIcon && (
                          <div className="w-4 h-4">
                            {chain.iconUrl && (
                              <img
                                alt={chain.name ?? 'Chain icon'}
                                src={chain.iconUrl}
                                className="w-4 h-4"
                              />
                            )}
                          </div>
                        )}
                        {chain?.name}
                      </button>

                      <button 
                        disabled
                        className="bg-gradient-primary/50 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 cursor-not-allowed flex items-center gap-2"
                      >
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                        Review Terms...
                      </button>
                    </div>
                  );
                }

                // Fully authenticated and terms accepted
                return (
                  <div className="flex gap-3">
                    <button
                      onClick={handleChainModal}
                      className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2"
                      type="button"
                    >
                      {chain?.hasIcon && (
                        <div className="w-4 h-4">
                          {chain.iconUrl && (
                            <img
                              alt={chain.name ?? 'Chain icon'}
                              src={chain.iconUrl}
                              className="w-4 h-4"
                            />
                          )}
                        </div>
                      )}
                      {chain?.name}
                    </button>

                    <div className="relative">
                      <button 
                        onClick={handleAccountModal} 
                        type="button"
                        className="bg-gradient-primary hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover:shadow-glow flex items-center gap-2"
                      >
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        {account.displayName}
                        {account.displayBalance
                          ? ` (${account.displayBalance})`
                          : ''}
                      </button>
                    </div>

                    <button
                      onClick={handleSignOut}
                      className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300"
                    >
                      Sign Out
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        }}
      </ConnectButton.Custom>

      {showTerms && address && session && status === 'authenticated' && (
        <TermsOfServiceDialog
          open={showTerms}
          onAccept={handleTermsAccept}
          onDecline={handleTermsDecline}
          userAddress={address}
        />
      )}
    </>
  );
}