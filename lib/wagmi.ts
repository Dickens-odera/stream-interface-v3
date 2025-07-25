//'use client'

import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  metaMaskWallet,
  coinbaseWallet,
  trustWallet,
  okxWallet,
  rabbyWallet,
  phantomWallet,
  rainbowWallet
} from '@rainbow-me/rainbowkit/wallets';
import {
  linea,
  base,
  celo,
  arbitrum,
  bsc,
  polygon
} from 'wagmi/chains';

const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID!

export const config = getDefaultConfig({
  appName: 'Ajira Pay Finance',
  projectId: projectId as string,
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
        phantomWallet,
        trustWallet,
        okxWallet,
        rabbyWallet,
        rainbowWallet
      ],
    },
  ],
  ssr: false, //true for server-side rendering
  appDescription: "Real-time token streaming and vesting for onchain teams."
});