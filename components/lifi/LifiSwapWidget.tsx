'use client';

import type { WidgetConfig } from '@lifi/widget';
import { LiFiWidget, WidgetSkeleton } from '@lifi/widget';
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
    apiKey: `${LIFI_API_KEY}`,
    integrator: `${LIFI_APP_IDENTIFIER}`
  } as Partial<WidgetConfig>;

  return (
    <div>
      <ClientOnly fallback={<WidgetSkeleton config={config} />}>
        <LiFiWidget 
            config={config} 
            integrator={`${LIFI_APP_IDENTIFIER}`}
            apiKey={`${LIFI_API_KEY}`}
        />
      </ClientOnly>
    </div>
  );
}