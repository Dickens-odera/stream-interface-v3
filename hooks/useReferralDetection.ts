import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';

export function useReferralDetection() {
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [isProcessingReferral, setIsProcessingReferral] = useState(false);
  const [referralProcessed, setReferralProcessed] = useState(false);

  useEffect(() => {
    const processReferral = async () => {
      // Only process if user is authenticated and we haven't processed yet
      if (status !== 'authenticated' || !session?.address || referralProcessed || isProcessingReferral) {
        return;
      }

      const referralCode = searchParams?.get('ref');
      if (!referralCode) {
        return;
      }

      setIsProcessingReferral(true);

      try {
        // Check if user already has a referrer
        const checkResponse = await fetch('/api/referrals/referral-status');
        const checkData = await checkResponse.json();
        
        if (checkData.hasReferrer) {
          console.log('User already has a referrer');
          setReferralProcessed(true);
          return;
        }

        // Register the referral
        const response = await fetch('/api/referrals/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ referralCode }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          console.log('Referral registered successfully');
          // Optionally show success toast
          // toast({ title: "Welcome!", description: "You've been referred successfully!" });
          
          // Clean URL by removing the ref parameter
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('ref');
          window.history.replaceState({}, '', newUrl.toString());
        } else {
          console.error('Failed to register referral:', data.error);
        }
      } catch (error) {
        console.error('Error processing referral:', error);
      } finally {
        setIsProcessingReferral(false);
        setReferralProcessed(true);
      }
    };

    processReferral();
  }, [searchParams, session, status, referralProcessed, isProcessingReferral]);

  return {
    isProcessingReferral,
    referralProcessed
  };
}