'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  metaMaskWallet,
  coinbaseWallet,
  trustWallet,
  okxWallet,
  rabbyWallet,
} from '@rainbow-me/rainbowkit/wallets';
import {
  arbitrum,
  base,
  bsc,
  celo,
  linea,
  polygon,
} from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Vesting Streams App',
  projectId: 'YOUR_PROJECT_ID',
  chains: [
    base,
    linea,
    arbitrum,
    bsc,
    celo,
    polygon,
  ],
  wallets: [
    {
      groupName: 'Popular',
      wallets: [
        metaMaskWallet,
        coinbaseWallet,
        trustWallet,
        okxWallet,
        rabbyWallet,
      ],
    },
  ],
  ssr: false,
});