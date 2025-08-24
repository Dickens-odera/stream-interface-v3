import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import {
  metaMaskWallet,
  coinbaseWallet,
  trustWallet,
  okxWallet,
  rabbyWallet,
  phantomWallet,
  rainbowWallet,
  binanceWallet,
  bybitWallet,
  bitgetWallet,
  frameWallet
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
    linea,
    //base,
    //arbitrum,
    bsc,
    celo,
    polygon,
  ],
  wallets: [
    {
      groupName: 'Recommended',
      wallets: [
        metaMaskWallet,
        binanceWallet,
        bybitWallet,
        coinbaseWallet,
        bitgetWallet,
        okxWallet,
        phantomWallet,
        trustWallet,
        rabbyWallet,
        frameWallet
      ],
    },
  ],
  ssr: true, //true for server-side rendering
  appDescription: "Real-time token streaming and vesting for onchain teams."
});