// app/tokens/[symbol]/page.tsx
'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ArrowLeft, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';
// import { TradingViewWidget, Themes } from 'react-tradingview-widget';
import { useToast } from '@/hooks/use-toast';

export default function TokenDetails() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [buyAmount, setBuyAmount] = useState('');

  const symbol = params.symbol as string;

  const tokenData = {
    symbol: symbol?.toUpperCase() || 'USDC',
    name: 'USD Coin',
    price: 1.0002,
    priceChangePercent24h: 0.01,
    marketCap: 32540000000,
    volume24h: 4230000000,
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    return num.toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold">{tokenData.name}</h1>
        <Badge>{tokenData.symbol}</Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Price</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">${tokenData.price}</span>
                  <div className="flex items-center text-crypto-cyan">
                    <TrendingUp className="w-4 h-4" />
                    <span>{tokenData.priceChangePercent24h}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Market Cap</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-xl font-bold">${formatNumber(tokenData.marketCap)}</span>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>24h Volume</CardTitle>
              </CardHeader>
              <CardContent>
                <span className="text-xl font-bold">${formatNumber(tokenData.volume24h)}</span>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Price Chart
              </CardTitle>
            </CardHeader>
            {/* <CardContent>
              <div className="h-96">
                <TradingViewWidget
                  symbol={`${tokenData.symbol}USD`}
                  theme={Themes.DARK}
                  autosize
                />
              </div>
            </CardContent> */}
          </Card>
        </div>

        <Card className="bg-gradient-cosmic">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Trade {tokenData.symbol}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Amount (USD)"
              value={buyAmount}
              onChange={(e) => setBuyAmount(e.target.value)}
            />
            <Button className="w-full bg-crypto-cyan hover:bg-crypto-cyan/90">
              Buy {tokenData.symbol}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}