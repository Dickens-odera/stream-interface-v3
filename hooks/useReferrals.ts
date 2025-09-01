'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './use-auth';
import type { 
  ReferralData, 
  GeneratedReferralCode, 
  UseReferralsReturn 
} from '@/types/referral';

export function useReferrals(): UseReferralsReturn {
  const { isAuthenticated, address } = useAuth();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateReferralCode = useCallback(async (): Promise<GeneratedReferralCode | null> => {
    if (!isAuthenticated) return null;
    
    setLoading(true);
    try {
      const response = await fetch('/api/referrals/generate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      if (response.ok) {
        return data;
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setError(err?.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const fetchReferralStats = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/referrals/stats');
      const data = await response.json();
      
      if (response.ok) {
        setReferralData(data);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Memoize registerReferral function
  const registerReferral = useCallback(async (referralCode: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    
    setLoading(true);
    try {
      const response = await fetch('/api/referrals/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referralCode })
      });
      
      const data = await response.json();
      if (response.ok) {
        return true;
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setError(err?.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchReferralStats();
    }
  }, [isAuthenticated, fetchReferralStats]);

  return {
    referralData,
    loading,
    error,
    generateReferralCode,
    fetchReferralStats,
    registerReferral,
    refetch: fetchReferralStats
  };
}