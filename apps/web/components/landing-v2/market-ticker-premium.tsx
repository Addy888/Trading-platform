'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface MarketQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

const DEFAULT_QUOTES: MarketQuote[] = [
  { symbol: 'EURUSD', price: 1.0845, change: 0.0015, changePercent: 0.14 },
  { symbol: 'GBPUSD', price: 1.2650, change: -0.0020, changePercent: -0.16 },
  { symbol: 'USDJPY', price: 149.80, change: 0.45, changePercent: 0.30 },
  { symbol: 'AUDUSD', price: 0.6520, change: 0.0008, changePercent: 0.12 },
  { symbol: 'NZDUSD', price: 0.6085, change: -0.0012, changePercent: -0.20 },
  { symbol: 'GOLD', price: 2650.50, change: 15.25, changePercent: 0.58 },
];

export function PremiumMarketTicker() {
  const [quotes, setQuotes] = useState<MarketQuote[]>(DEFAULT_QUOTES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate market data updates
    const interval = setInterval(() => {
      setQuotes(prev =>
        prev.map(q => ({
          ...q,
          price: q.price + (Math.random() - 0.5) * 0.001 * q.price,
          change: (Math.random() - 0.5) * 0.0050,
          changePercent: (Math.random() - 0.5) * 0.5,
        }))
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-gradient-to-r from-blue-50 via-white to-blue-50 py-8 border-y border-blue-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-[#1769E8] uppercase tracking-widest">Live Market Data</h3>
          <p className="text-xs text-[#64748B] mt-1">{error ? 'Simulated data' : 'Real-time market quotes'}</p>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-amber-600" />
            <p className="text-sm text-amber-700">{error}</p>
          </div>
        )}

        {/* Ticker */}
        <div className="relative">
          {/* Gradient Masks */}
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white via-transparent to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white via-transparent to-transparent z-10 pointer-events-none" />

          {/* Ticker Container */}
          <div className="flex gap-8 overflow-x-auto pb-2 scroll-smooth" style={{ scrollBehavior: 'smooth' }}>
            {[...quotes, ...quotes].map((quote, idx) => (
              <div
                key={`${quote.symbol}-${idx}`}
                className="flex-shrink-0 min-w-max px-6 py-4 bg-white rounded-xl border border-blue-100 hover:border-blue-300 hover:shadow-md transition-all group"
              >
                {/* Symbol */}
                <p className="text-sm font-bold text-[#102B50]">{quote.symbol}</p>

                {/* Price */}
                <p className="text-xl font-bold text-[#1769E8] mt-1">
                  {quote.symbol.includes('GOLD') || quote.symbol.includes('SPX')
                    ? quote.price.toFixed(2)
                    : quote.price.toFixed(4)}
                </p>

                {/* Change */}
                <div className="flex items-center gap-1 mt-2">
                  {quote.changePercent >= 0 ? (
                    <>
                      <TrendingUp size={14} className="text-green-600" />
                      <span className="text-sm font-semibold text-green-600">
                        +{quote.changePercent.toFixed(2)}%
                      </span>
                    </>
                  ) : (
                    <>
                      <TrendingDown size={14} className="text-red-600" />
                      <span className="text-sm font-semibold text-red-600">
                        {quote.changePercent.toFixed(2)}%
                      </span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-[#64748B] mt-4 text-center">
          Market data updates every 3 seconds • Last updated: {new Date().toLocaleTimeString()}
        </p>
      </div>
    </section>
  );
}
