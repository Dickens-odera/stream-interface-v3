import { SiweMessage } from 'siwe';

export interface SiweSession {
  address: string;
  chainId: number;
  issuedAt: string;
  expirationTime?: string;
}

export async function createSiweMessage(address: string, chainId: number): Promise<string> {
  const domain = window.location.host;
  const origin = window.location.origin;
  
  const message = new SiweMessage({
    domain,
    address,
    statement: 'Sign in to access your account',
    uri: origin,
    version: '1',
    chainId,
    nonce: await generateNonce(),
    issuedAt: new Date().toISOString(),
    expirationTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
  });

  return message.prepareMessage();
}

async function generateNonce(): Promise<string> {
  const response = await fetch('/api/auth/nonce');
  const { nonce } = await response.json();
  return nonce;
}