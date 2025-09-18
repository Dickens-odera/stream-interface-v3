"use client"

import { useState } from "react";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { TermsOfServiceDialog } from "./TermsOfServiceDialog";
import { useAccount, useDisconnect } from "wagmi";
import { useIsMobile } from "@/hooks/use-mobile"; 
import { useAuth } from "@/hooks/use-auth";

export function WalletConnectButton() {
  const [showTerms, setShowTerms] = useState(false);
  const [pendingConnection, setPendingConnection] = useState(false);
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const isMobile = useIsMobile();

  const { session } = useAuth()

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

  // Helper function to truncate address for mobile
  const formatAddress = (address: string) => {
    if (!isMobile) return address;
    // More aggressive truncation for mobile nav
    return `${address.slice(0, 4)}...${address.slice(-3)}`;
  };

  // Helper function to format balance for mobile
  const formatBalance = (balance: string) => {
    if (!isMobile) return balance;
    // Keep it very short for mobile nav
    const match = balance.match(/(\d+\.?\d*)/);
    if (match) {
      const num = parseFloat(match[1]);
      if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
      if (num >= 1) return num.toFixed(2);
      return num.toFixed(3);
    }
    return balance;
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
          const connected = ready && account && chain;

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
              className="flex items-center"
            >
              {(() => {
                if (!connected) {
                  return (
                    <button 
                      onClick={openConnectModal} 
                      type="button"
                      className={`bg-gradient-primary hover:opacity-90 text-white font-medium rounded-lg transition-all duration-300 hover:shadow-glow ${
                        isMobile 
                          ? "py-2 px-4 text-sm" 
                          : "py-2 px-4 text-sm"
                      }`}
                    >
                      {isMobile ? "Connect" : "Connect Wallet"}
                    </button>
                  );
                }

                if (chain.unsupported) {
                  return (
                    <button 
                      onClick={openChainModal} 
                      type="button"
                      className={`bg-destructive hover:opacity-90 text-white font-medium rounded-lg transition-all duration-300 ${
                        isMobile 
                          ? "py-2 px-3 text-xs" 
                          : "py-2 px-4 text-sm"
                      }`}
                    >
                      {isMobile ? "Wrong Net" : "Wrong network"}
                    </button>
                  );
                }

                // Mobile layout: Separate chain button and wallet button
                if (isMobile) {
                  return (
                    <div className="flex items-center gap-2">
                      {/* Chain button */}
                      <button
                        onClick={openChainModal}
                        className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-2 rounded-lg border border-border/50 transition-all duration-300 flex items-center justify-center min-h-[36px]"
                        type="button"
                      >
                        {chain.hasIcon && chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            className="w-4 h-4"
                          />
                        )}
                      </button>

                      {/* Wallet button */}
                      <button 
                        onClick={openAccountModal} 
                        type="button"
                        className="bg-gradient-primary hover:opacity-90 text-white font-medium py-2 px-3 rounded-lg transition-all duration-300 hover:shadow-glow flex items-center justify-center max-w-[120px] min-h-[36px] flex-1"
                      >
                        <div className="flex flex-col items-center min-w-0 leading-tight">
                          <span className="text-xs font-medium truncate w-full text-center">
                            {formatAddress(account.displayName)}
                          </span>
                          {account.displayBalance && (
                            <span className="text-[10px] opacity-75 truncate w-full text-center">
                              {formatBalance(account.displayBalance)}
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  );
                }

                // Desktop layout: Separate buttons
                return (
                  <div className="flex gap-3">
                    <button
                      onClick={openChainModal}
                      className="bg-muted/20 hover:bg-muted/30 backdrop-blur-sm text-foreground font-medium py-2 px-3 rounded-lg border border-border/50 transition-all duration-300 flex items-center gap-2 text-sm"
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
                      <span className="truncate">{chain.name}</span>
                    </button>

                    <button 
                      onClick={openAccountModal} 
                      type="button"
                      className="bg-gradient-primary hover:opacity-90 text-white font-medium py-2 px-4 rounded-lg transition-all duration-300 hover:shadow-glow text-sm"
                    >
                      <span className="truncate">
                        {account.displayName}
                        {account.displayBalance
                          ? ` (${account.displayBalance})`
                          : ''}
                      </span>
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        }}
      </ConnectButton.Custom>

      {showTerms && session?.address && (
        <TermsOfServiceDialog
          open={showTerms}
          onAccept={handleTermsAccept}
          onDecline={handleTermsDecline}
          userAddress={session.address}
        />
      )}
    </>
  );
}