"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, ArrowRight, Shield } from "lucide-react";
import { useChainModal } from "@rainbow-me/rainbowkit";

const PresaleChainSwitch = () => {
  const [isHovered, setIsHovered] = useState(false);
  const { openChainModal } = useChainModal();
  
  return (
    <div className="flex items-center justify-center min-h-[500px] p-6">
      {/* Subtle ambient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-crypto-cyan/[0.03] via-transparent to-primary/[0.02]" />
      
      {/* Single floating orb for depth */}
      <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-crypto-cyan/[0.08] rounded-full blur-3xl animate-pulse" />
      
      <Card className="relative max-w-lg w-full bg-gradient-cosmic border-border/50 backdrop-blur-xl shadow-2xl">
        <CardContent className="p-12 text-center space-y-8">
          {/* Premium icon with your theme colors */}
          <div className="relative inline-flex">
            <div className="w-20 h-20 bg-gradient-to-br from-crypto-cyan/30 via-crypto-orange/20 to-primary/30 rounded-2xl flex items-center justify-center border border-border/30 backdrop-blur-sm shadow-2xl shadow-primary/25">
              <Wallet className="w-10 h-10 text-foreground drop-shadow-lg" />
            </div>
            {/* Refined glow matching your theme */}
            <div className="absolute inset-0 w-20 h-20 bg-gradient-to-br from-crypto-cyan/20 via-crypto-orange/15 to-primary/20 rounded-2xl blur-lg -z-10" />
          </div>

          {/* Typography matching your presale component */}
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Switch to Linea Network
              </h2>
              <p className="text-lg text-foreground/90 font-medium">
                Unlock AJP Presale Access
              </p>
            </div>
            
            <p className="text-muted-foreground text-base leading-relaxed max-w-sm mx-auto">
              The AJP presale is exclusively available on Linea mainnet. Switch networks to participate.
            </p>
          </div>

          {/* Network badge with your styling */}
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-primary/20 via-crypto-cyan/10 to-primary/20 rounded-xl border border-primary/30 backdrop-blur-sm">
            <div className="w-3 h-3 bg-crypto-cyan rounded-full animate-pulse shadow-glow" />
            <span className="text-foreground font-semibold text-sm tracking-wide">LINEA MAINNET</span>
          </div>

          {/* CTA button matching your presale style */}
          <Button
            onClick={openChainModal}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative group w-full h-12 bg-gradient-primary hover:opacity-90 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-primary/30 border border-primary/20"
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              Switch Network
              <ArrowRight className={`w-5 h-5 transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
            </span>
            {/* Shine effect like your presale button */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          </Button>

          {/* Help text matching your component style */}
          <div className="p-4 bg-muted/20 rounded-lg border border-border/30 backdrop-blur-sm">
            <div className="flex items-center gap-2 justify-center text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Secure network switching via your connected wallet</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PresaleChainSwitch;