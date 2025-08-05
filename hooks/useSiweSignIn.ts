'use client';

import { useState, useCallback } from 'react';
import { useAccount, useSignMessage } from 'wagmi';
import { signIn, getCsrfToken } from 'next-auth/react';
import { SiweMessage } from 'siwe';

export interface SiweSignInState {
  isLoading: boolean;
  error: string | null;
}

export function useSiweSignIn() {
  const { address, chainId } = useAccount();
  const { signMessageAsync } = useSignMessage();
  
  const [state, setState] = useState<SiweSignInState>({
    isLoading: false,
    error: null,
  });

  const signInWithEthereum = useCallback(async () => {
    if (!address || !chainId) {
      setState(prev => ({ 
        ...prev, 
        error: 'Please connect your wallet first' 
      }));
      return { success: false };
    }

    setState({ isLoading: true, error: null });

    try {
      // Get CSRF token
      const csrfToken = await getCsrfToken();
      if (!csrfToken) {
        throw new Error('Unable to get CSRF token');
      }

      // Create SIWE message
      const message = new SiweMessage({
        domain: window.location.host,
        address: address,
        statement: 'Sign in with Ethereum to the app.',
        uri: window.location.origin,
        version: '1',
        chainId: chainId,
        nonce: csrfToken,
        issuedAt: new Date().toISOString(),
        expirationTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });

      const messageString = message.prepareMessage();

      // Sign message
      const signature = await signMessageAsync({
        message: messageString,
      });

      // Sign in with NextAuth
      const result = await signIn('credentials', {
        message: messageString,
        signature,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      setState({ isLoading: false, error: null });
      return { success: true };

    } catch (error) {
      console.error('Sign-in error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Sign-in failed';
      setState({ isLoading: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, [address, chainId, signMessageAsync]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    signInWithEthereum,
    clearError,
  };
}