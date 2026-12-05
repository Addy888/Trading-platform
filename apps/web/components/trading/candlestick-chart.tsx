'use client';

import { useTheme } from '@/lib/theme-context';
import { useEffect, useRef } from 'react';
import { 
  createChart, 
  IChartApi, 
  ISeriesApi, 
  CandlestickData, 
  Time,
  CrosshairMode,
  CandlestickSeries as CandlestickSeriesType,
} from 'lightweight-charts';

function chartColors(container: HTMLElement) {
  // Canvas needs resolved colors, not CSS variable references.
  const styles = getComputedStyle(container);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  const line = { color: token('--line') };
  const crosshair = { color: token('--muted'), labelBackgroundColor: token('--primary-dark') };
  return {
    layout: { background: { color: token('--card') }, textColor: token('--muted') },
    grid: { vertLines: line, horzLines: line },
    crosshair: { mode: CrosshairMode.Normal, vertLine: crosshair, horzLine: crosshair },
    rightPriceScale: { borderColor: line.color },
    timeScale: { borderColor: line.color },
  };
}

interface CandlestickChartProps {
  data: Array<{ time: number; open: number; high: number; low: number; close: number }>;
  latestCandleUpdate?: { time: number; open: number; high: number; low: number; close: number } | null;
  symbol: string;
  timeframe: string;
  dataSource?: 'TWELVE_DATA';
  connectionState: 'CONNECTED' | 'CONNECTING' | 'STALE' | 'DISCONNECTED' | 'ERROR';
  latestPrice?: number;
  lastUpdatedAt?: string | null;
  serverFetchedAt?: string | null;
  quoteReceivedAt?: string | null;
  error?: string | null;
  renderError?: string | null;
  onChartError?: (message: string | null) => void;
  loading?: boolean;
  onRetry?: () => void;
  // ✅ PHASE 2 & 5: Pagination and navigation props
  onLoadOlderCandles?: () => void;
  isLoadingHistory?: boolean;
  hasMoreHistory?: boolean;
  onGoToLatest?: () => void;
}

export function CandlestickChart({ 
  data, 
  latestCandleUpdate, 
  symbol, 
  timeframe, 
  dataSource, 
  connectionState, 
  latestPrice, 
  lastUpdatedAt, 
  serverFetchedAt, 
  quoteReceivedAt, 
  error, 
  renderError, 
  onChartError, 
  loading = false, 
  onRetry,
  // ✅ PHASE 2 & 5: Pagination and navigation props
  onLoadOlderCandles,
  isLoadingHistory = false,
  hasMoreHistory = true,
  onGoToLatest
}: CandlestickChartProps) {
  const { theme } = useTheme();
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const onChartErrorRef = useRef(onChartError);
  const hasLatestPrice = typeof latestPrice === 'number' && Number.isFinite(latestPrice) && latestPrice > 0;

  // ✅ PHASE 5: Handle "Go To Latest" action
  useEffect(() => {
    if (onGoToLatest && chartRef.current) {
      // Expose scrollToRealTime functionality
      const handleGoToLatest = () => {
        if (chartRef.current) {
          chartRef.current.timeScale().scrollToRealTime();
        }
      };
      
      // Store the handler
      (window as any).__chartGoToLatest = handleGoToLatest;
    }
  }, [onGoToLatest]);

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    let chart: IChartApi;
    let series: ISeriesApi<'Candlestick'>;
    try {
      const colors = chartColors(container);
      chart = createChart(container, {
        width: container.clientWidth,
        height: Math.max(container.clientHeight, 320),
        ...colors,
        timeScale: {
          ...colors.timeScale,
          timeVisible: true,
          secondsVisible: false,
        },
      });

      series = chart.addSeries(CandlestickSeriesType, {
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      });
    } catch (chartInitializationError) {
      const detail = chartInitializationError instanceof Error
        ? chartInitializationError.message
        : String(chartInitializationError);
      onChartErrorRef.current?.(`Lightweight Charts initialization failed: ${detail}`);
      return;
    }

    chartRef.current = chart;
    candleSeriesRef.current = series;
    onChartErrorRef.current?.(null);

    const handleResize = () => {
      if (chartRef.current) {
        chartRef.current.applyOptions({
          width: container.clientWidth,
          height: Math.max(container.clientHeight, 320),
        });
      }
    };

    window.addEventListener('resize', handleResize);
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(handleResize);
    resizeObserver?.observe(container);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
        candleSeriesRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (chartContainerRef.current) {
      chartRef.current?.applyOptions(chartColors(chartContainerRef.current));
    }
  }, [theme]);

  useEffect(() => {
    if (candleSeriesRef.current && data.length > 0) {
      const formattedData: CandlestickData[] = data.map(d => ({
        time: d.time as Time,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));
      try {
        candleSeriesRef.current.setData(formattedData);
        chartRef.current?.timeScale().fitContent();
        onChartErrorRef.current?.(null);
      } catch (chartDataError) {
        const detail = chartDataError instanceof Error ? chartDataError.message : String(chartDataError);
        onChartErrorRef.current?.(`Lightweight Charts rejected historical candles: ${detail}`);
      }
    } else if (candleSeriesRef.current) {
      try {
        candleSeriesRef.current.setData([]);
      } catch (chartDataError) {
        const detail = chartDataError instanceof Error ? chartDataError.message : String(chartDataError);
        onChartErrorRef.current?.(`Lightweight Charts could not clear candle data: ${detail}`);
      }
    }
  }, [data]);

  useEffect(() => {
    const lastHistoryCandle = data.at(-1);
    if (!latestCandleUpdate || !candleSeriesRef.current) {
      return;
    }
    
    // ✅ FIXED: Only update if the new candle is newer or same timestamp as last history candle
    if (lastHistoryCandle && latestCandleUpdate.time < lastHistoryCandle.time) {
      console.warn('[CandlestickChart] Ignoring outdated candle update:', {
        updateTime: new Date(latestCandleUpdate.time * 1000).toISOString(),
        lastHistoryTime: new Date(lastHistoryCandle.time * 1000).toISOString()
      });
      return;
    }

    try {
      const updateData = {
        time: latestCandleUpdate.time as Time,
        open: latestCandleUpdate.open,
        high: latestCandleUpdate.high,
        low: latestCandleUpdate.low,
        close: latestCandleUpdate.close,
      };
      
      // ✅ Validate update data before applying
      const { open, high, low, close } = updateData;
      if (!Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close)) {
        console.error('[CandlestickChart] Non-finite OHLC in update:', updateData);
        onChartErrorRef.current?.('Received invalid candle update: non-finite price values');
        return;
      }
      
      const maxPrice = Math.max(open, close);
      const minPrice = Math.min(open, close);
      
      if (high < maxPrice || high < low) {
        console.error('[CandlestickChart] OHLC violation in update (high):', updateData);
        onChartErrorRef.current?.(`Invalid candle update: high (${high.toFixed(5)}) must be >= max(open, close, low)`);
        return;
      }
      
      if (low > minPrice || low > high) {
        console.error('[CandlestickChart] OHLC violation in update (low):', updateData);
        onChartErrorRef.current?.(`Invalid candle update: low (${low.toFixed(5)}) must be <= min(open, close)`);
        return;
      }
      
      console.log('[CandlestickChart] Applying valid candle update:', {
        time: new Date(latestCandleUpdate.time * 1000).toISOString(),
        values: updateData,
        action: lastHistoryCandle && latestCandleUpdate.time === lastHistoryCandle.time ? 'update' : 'append'
      });
      
      candleSeriesRef.current.update(updateData);
      onChartErrorRef.current?.(null);
    } catch (chartUpdateError) {
      const detail = chartUpdateError instanceof Error ? chartUpdateError.message : String(chartUpdateError);
      console.error('[CandlestickChart] Update error:', detail);
      onChartErrorRef.current?.(`Lightweight Charts rejected a candle update: ${detail}`);
    }
  }, [data, latestCandleUpdate]);

  // ✅ PHASE 2: Detect scroll to left edge and trigger historical pagination
  useEffect(() => {
    if (!chartRef.current || !onLoadOlderCandles || !data.length || isLoadingHistory || !hasMoreHistory) {
      return;
    }
    
    const timeScale = chartRef.current.timeScale();
    
    const handleVisibleRangeChange = () => {
      try {
        const logicalRange = timeScale.getVisibleLogicalRange();
        if (!logicalRange) return;
        
        const dataLength = data.length;
        if (dataLength === 0) return;
        
        // Trigger load when user is within 10% of the left edge (oldest data)
        const leftEdgeThreshold = dataLength * 0.1;
        
        if (logicalRange.from < leftEdgeThreshold) {
          console.log('[CandlestickChart] User near left edge, triggering historical load:', {
            logicalFrom: logicalRange.from,
            threshold: leftEdgeThreshold,
            dataLength
          });
          onLoadOlderCandles();
        }
      } catch (err) {
        console.error('[CandlestickChart] Error in visible range handler:', err);
      }
    };
    
    const unsubscribe = timeScale.subscribeVisibleLogicalRangeChange(handleVisibleRangeChange) as (() => void) | undefined;
    
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [data, onLoadOlderCandles, isLoadingHistory, hasMoreHistory]);

  return (
    <div className="relative w-full h-full min-h-[320px]">
      <div className="absolute top-2 left-2 z-10 max-w-[calc(100%-1rem)] flex flex-wrap items-center gap-x-2 gap-y-1 bg-surface/90 px-3 py-2 rounded">
        <span className="text-ink font-semibold text-sm">{symbol}</span>
        <span className="text-muted ml-2 text-xs">{timeframe}</span>
        {hasLatestPrice && (
          <span className="text-ink ml-2 text-xs font-mono" title="Twelve Data last/display price; not an executable bid or ask.">
            Last · display-only {latestPrice?.toFixed(5)}
          </span>
        )}
        {lastUpdatedAt && Number.isFinite(Date.parse(lastUpdatedAt)) && (
          <span
            className="text-muted ml-2 text-xs"
            title={`Provider quote timestamp: ${new Date(lastUpdatedAt).toISOString()}`}
          >
            Quote time: {new Date(lastUpdatedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}
        {serverFetchedAt && Number.isFinite(Date.parse(serverFetchedAt)) && (
          <span
            className="text-muted ml-2 text-xs"
            title={`Server provider request completed: ${new Date(serverFetchedAt).toISOString()}`}
          >
            Server fetch: {new Date(serverFetchedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}
        {quoteReceivedAt && Number.isFinite(Date.parse(quoteReceivedAt)) && (
          <span className="text-muted ml-2 text-xs" title={`Received by this web app: ${new Date(quoteReceivedAt).toISOString()}`}>
            App received: {new Date(quoteReceivedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}
        {data.length > 0 && (
          <span className="text-muted ml-2 text-xs">• {data.length} candles</span>
        )}
        <span
          className={`ml-2 text-xs ${connectionState === 'CONNECTED' ? 'text-tone-green' : connectionState === 'STALE' ? 'text-tone-yellow' : connectionState === 'CONNECTING' ? 'text-tone-blue' : 'text-tone-red'}`}
          title={connectionState === 'STALE' ? 'The provider quote timestamp is older than the freshness threshold. Its subscription delay entitlement is not known.' : undefined}
        >
          {dataSource || 'Twelve Data'} · {connectionState === 'CONNECTED' ? 'quote available · polling' : connectionState === 'STALE' ? 'stale quote' : connectionState === 'CONNECTING' ? 'requesting quote' : connectionState === 'ERROR' ? 'quote request error' : 'no quote'}
        </span>
      </div>
      
      {/* ✅ PHASE 5: Navigation controls */}
      {onGoToLatest && data.length > 0 && (
        <div className="absolute top-2 right-2 z-10 flex flex-col gap-2">
          <button
            onClick={() => {
              if (chartRef.current) {
                chartRef.current.timeScale().scrollToRealTime();
              }
            }}
            className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-500 transition-colors shadow-lg"
            title="Jump to most recent candle"
          >
            Go To Latest
          </button>
          
          {isLoadingHistory && (
            <div className="px-3 py-1.5 bg-card/90 text-muted text-xs rounded shadow-lg flex items-center gap-2">
              <svg className="animate-spin h-3 w-3 text-muted" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading history...
            </div>
          )}
          
          {!hasMoreHistory && data.length > 100 && (
            <div className="px-3 py-1.5 bg-card/90 text-muted text-xs rounded shadow-lg">
              All history loaded
            </div>
          )}
        </div>
      )}
      
      {(data.length === 0 || renderError) && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 z-20">
          <div className="text-center p-6 bg-surface rounded-lg border border-line">
            <p className="text-muted text-sm font-semibold mb-1">
            {renderError ? 'Chart Error' : loading ? 'Loading Twelve Data candles…' : 'No Chart Data Available'}
            </p>
            <p className="text-muted text-xs max-w-lg">
            {renderError || (loading ? 'Requesting genuine historical market data.' : error || 'Waiting for genuine Twelve Data candle data.')}
            </p>
            {!loading && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 px-3 py-1 rounded bg-blue-600 text-white text-xs hover:bg-blue-500"
              >
                Retry candle request
              </button>
            )}
          </div>
        </div>
      )}
      <div ref={chartContainerRef} className="w-full h-full min-h-[320px]" />
    </div>
  );
}
