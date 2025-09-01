'use client';

import { useState, useEffect } from 'react';
import { useAuth } from './use-auth';

export function useReferrals() {
  const { isAuthenticated, address } = useAuth();
  const [referralData, setReferralData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateReferralCode = async () => {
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
  };

  const fetchReferralStats = async () => {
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
  };

  const registerReferral = async (referralCode: string) => {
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
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchReferralStats();
    }
  }, [isAuthenticated]);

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