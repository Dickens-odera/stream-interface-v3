'use client';

import { useSession, signOut } from 'next-auth/react';
import { useAccount } from 'wagmi';

export function useAuth() {
  const { data: session, status } = useSession();
  const { isConnected } = useAccount();

  return {
    isAuthenticated: status === 'authenticated' && !!session,
    isLoading: status === 'loading',
    user: session?.user || null,
    address: session?.address || undefined,
    chainId: session?.chainId || undefined,
    ens: session?.ens || undefined,
    signOut: () => signOut(),
    isConnected,
    session,
  };
}