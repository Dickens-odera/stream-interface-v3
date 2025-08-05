"use client"

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSignMessage, useAccount } from "wagmi";
import { useToast } from "@/hooks/use-toast";

interface TermsOfServiceDialogProps {
  open: boolean;
  onAccept: () => void;
  onDecline: () => void;
  userAddress: string;
}

export function TermsOfServiceDialog({ open, onAccept, onDecline, userAddress }: TermsOfServiceDialogProps) {
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signMessageAsync } = useSignMessage();
  const { address } = useAccount();
  const { toast } = useToast();

  const termsMessage = `By connecting my wallet to Ajira Pay Finance, I agree to the Terms of Service and Privacy Policy. I understand that this is a decentralized application and I am responsible for my own funds and transactions.

Wallet Address: ${userAddress}
Timestamp: ${new Date().toISOString()}`;

  const handleSign = async () => {
    if (!agreed) return;
    
    setIsLoading(true);
    try {
      await signMessageAsync({ 
        message: termsMessage,
        account: address as `0x${string}`
      });
      
      // Store the agreement in localStorage for this address
      localStorage.setItem(`terms_agreed_${userAddress}`, 'true');
      
      toast({
        title: "Terms Accepted",
        description: "You have successfully agreed to our terms of service.",
      });
      
      onAccept();
    } catch (error) {
      toast({
        title: "Signature Required",
        description: "You must sign the message to agree to our terms of service.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Terms of Service Agreement
          </DialogTitle>
          <DialogDescription>
            Please read and agree to our terms of service to continue using Ajira Pay Finance.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-96 w-full rounded border p-4">
          <div className="space-y-4 text-sm">
            <h3 className="font-semibold text-lg">Ajira Pay Finance Terms of Service</h3>
            
            <div className="space-y-3">
              <p>
                <strong>1. Acceptance of Terms</strong><br />
                By connecting your wallet and using Ajira Pay Finance, you agree to be bound by these Terms of Service.
              </p>
              
              <p>
                <strong>2. Description of Service</strong><br />
                Ajira Pay Finance is a decentralized application that enables token vesting, streaming, and portfolio management across multiple blockchains.
              </p>
              
              <p>
                <strong>3. User Responsibilities</strong><br />
                You are solely responsible for:
                - The security of your wallet and private keys
                - All transactions you initiate
                - Compliance with applicable laws and regulations
                - Understanding the risks associated with DeFi protocols
              </p>
              
              <p>
                <strong>4. Risks and Disclaimers</strong><br />
                You acknowledge that:
                - Smart contract interactions carry inherent risks
                - Token values can fluctuate significantly
                - Transactions on blockchain networks are irreversible
                - We do not control blockchain networks or their performance
              </p>
              
              <p>
                <strong>5. No Financial Advice</strong><br />
                Ajira Pay Finance does not provide financial, investment, or trading advice. All decisions are your own.
              </p>
              
              <p>
                <strong>6. Privacy</strong><br />
                We respect your privacy and only collect necessary data to provide our services. Your wallet address and transaction history may be publicly visible on the blockchain.
              </p>
              
              <p>
                <strong>7. Limitation of Liability</strong><br />
                Ajira Pay Finance and its developers shall not be liable for any direct, indirect, or consequential damages arising from your use of the service.
              </p>
              
              <p>
                <strong>8. Updates</strong><br />
                These terms may be updated from time to time. Continued use constitutes acceptance of any changes.
              </p>
            </div>
          </div>
        </ScrollArea>

        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="agree" 
              checked={agreed} 
              onCheckedChange={(checked) => setAgreed(checked === true)}
            />
            <label htmlFor="agree" className="text-sm">
              I have read and agree to the Terms of Service and Privacy Policy
            </label>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={onDecline}
              className="flex-1"
            >
              Decline
            </Button>
            <Button 
              onClick={handleSign}
              disabled={!agreed || isLoading}
              className="flex-1 bg-gradient-primary hover:opacity-90"
            >
              {isLoading ? "Signing..." : "Sign & Accept"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}