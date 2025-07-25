"use client"

import { useState } from "react";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { TermsOfServiceDialog } from "./TermsOfServiceDialog";
import { useAccount, useDisconnect } from "wagmi";

export function WalletConnectButton() {
  const [showTerms, setShowTerms] = useState(false);
  const [pendingConnection, setPendingConnection] = useState(false);
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();

  const hasAgreedToTerms = (userAddress: string) => {
    return localStorage.getItem(`terms_agreed_${userAddress}`) === 'true';
  };

  const handleConnectionSuccess = (userAddress: string) => {
    if (!hasAgreedToTerms(userAddress)) {
      setShowTerms(true);
      setPendingConnection(true);
    }
  };

  const handleTermsAccept = () => {
    setShowTerms(false);
    setPendingConnection(false);
  };

  const handleTermsDecline = () => {
    setShowTerms(false);
    setPendingConnection(false);
    disconnect();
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
          // Note: If your app doesn't use authentication, you
          // can remove all 'authenticationStatus' checks
          const ready = mounted && authenticationStatus !== 'loading';
          const connected =
            ready &&
            account &&
            chain &&
            (!authenticationStatus ||
              authenticationStatus === 'authenticated');

          // Check for terms when connection status changes
          if (connected && account?.address && !pendingConnection) {
            const shouldShowTerms = !hasAgreedToTerms(account.address);
            if (shouldShowTerms && !showTerms) {
              handleConnectionSuccess(account.address);
            }
          }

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
                if (!connected) {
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

                if (chain.unsupported) {
                  return (
                    <button 
                      onClick={openChainModal} 
                      type="button"
                      className="bg-destructive hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300"
                    >
                      Wrong network
                    </button>
                  );
                }

                return (
                  <div className="flex gap-3">
                    <button
                      onClick={openChainModal}
                      className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2"
                      type="button"
                    >
                      {chain.hasIcon && (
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
                      {chain.name}
                    </button>

                    <button 
                      onClick={openAccountModal} 
                      type="button"
                      className="bg-gradient-primary hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover:shadow-glow"
                    >
                      {account.displayName}
                      {account.displayBalance
                        ? ` (${account.displayBalance})`
                        : ''}
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        }}
      </ConnectButton.Custom>

      {showTerms && address && (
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