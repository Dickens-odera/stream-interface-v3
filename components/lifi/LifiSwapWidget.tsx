'use client';

import type { WidgetConfig } from '@lifi/widget';
import { LiFiWidget, WidgetSkeleton, ChainId } from '@lifi/widget';
import { ClientOnly } from '@/components/lifi/ClientOnly';

export function LifiSwapWidget() {
  const LIFI_APP_IDENTIFIER = process.env.AJIRAPAY_FINANCE_LIFI_WIDGET_STRING;
  const LIFI_API_KEY = process.env.LIFI_WINSTON_AJIRAPAY_FINANCE_API_KEY;

  const config = {
    appearance: 'dark',
    theme: {
      container: {
        boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.08)',
        borderRadius: '16px',
      },
    },
    //apiKey: `${LIFI_API_KEY}`,
  } as Partial<WidgetConfig>;

  return (
    <div>
      <ClientOnly fallback={<WidgetSkeleton config={config} />}>
        <LiFiWidget 
            config={config}
            integrator='AjiraPayFinance'
            fee={0.02}
            chains={
              {
                allow:[
                   ChainId.ETH,
                   ChainId.LNA,
                   ChainId.BSC,
                   ChainId.BAS,
                   ChainId.CEL,
                   ChainId.POL,
                   ChainId.AVA,
                   ChainId.LSK,
                   ChainId.UNI,
                   ChainId.SOE,
                   ChainId.WCC,
                   ChainId.OPT,
                   ChainId.OPB,
                   ChainId.ERA,
                   ChainId.DAI,
                   ChainId.DGE,
                   ChainId.MOD,
                   ChainId.MAM,
                   ChainId.SON,
                   ChainId.ARB,
                   ChainId.CRO,
                   ChainId.INK,
                   ChainId.HYP,
                   ChainId.BER,
                   ChainId.KAI,
                   ChainId.SOL,
                   ChainId.BTC
                ],
                deny:[
                  //ChainId.SOL,
                  //ChainId.BTC
                ]
              }
            }
        />
      </ClientOnly>
    </div>
  );
}