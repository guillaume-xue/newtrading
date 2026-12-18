// src/components/market/components/useTradingChartData.ts
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  CandlestickData,
  IChartApi,
  UTCTimestamp,
} from 'lightweight-charts';
import {
  fetchMarketHistory,
  CandleModel,
  QuoteModel,
} from '@/lib/api/marketApi';
import { TimeRange, getFromTimestampForRange } from '@/types/timeRange';
import { useMarketStream } from '@/hooks/useMarketStream';
import {
  TradingChartSeriesApi,
  applyLiveQuoteToSeries,
  applySeriesData,
  buildReplayCandles,
  normalizeMarketCandles,
} from '../components/market/components/trading-chart.styles';

export interface UseTradingChartDataParams {
  cleanSymbol: string;
  chartType: 'candlestick' | 'area';
  selectedRange: TimeRange;
  sparkline: boolean;
  chartRef: React.MutableRefObject<IChartApi | null>;
  seriesRef: React.MutableRefObject<TradingChartSeriesApi | null>;
  candlesDataRef: React.MutableRefObject<CandlestickData[]>;
  onPriceChange?: (price: number, basePrice?: number) => void;
  onViewportUpdate?: () => void;
  isReplayMode?: boolean;
  isReplaySelecting?: boolean;
  replayIndex?: number;
  replayPastelUpColor?: string;
  replayPastelDownColor?: string;
  onHistoryLoad?: (totalCandles: number) => void;
}

/**
 * Gère le chargement de l'historique des bougies, le streaming des cotations
 * en temps réel et le recadrage selon la plage temporelle sélectionnée.
 */
export function useTradingChartData({
  cleanSymbol,
  chartType,
  selectedRange,
  sparkline,
  chartRef,
  seriesRef,
  candlesDataRef,
  onPriceChange,
  onViewportUpdate,
  isReplayMode = false,
  isReplaySelecting = false,
  replayIndex = 0,
  replayPastelUpColor,
  replayPastelDownColor,
  onHistoryLoad,
}: UseTradingChartDataParams) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      let candles: CandlestickData[] = [];

      try {
        const data: CandleModel[] = await fetchMarketHistory(cleanSymbol);
        if (Array.isArray(data) && data.length > 0) {
          candles = normalizeMarketCandles(data);
        }
      } catch (error) {
        console.error(
          `[API ERROR] Chargement historique pour ${cleanSymbol} :`,
          error
        );
      }

      if (!isMounted || !seriesRef.current || candles.length === 0) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      candlesDataRef.current = candles;
      onHistoryLoad?.(candles.length);
      applySeriesData(seriesRef.current, candles, chartType);

      const latestCandle = candles[candles.length - 1];
      const firstCandle = candles[0];
      onPriceChange?.(latestCandle.close, firstCandle.open);

      requestAnimationFrame(() => {
        if (!chartRef.current || candles.length === 0) return;
        chartRef.current.timeScale().fitContent();
        onViewportUpdate?.();
      });

      setLoading(false);
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [
    cleanSymbol,
    chartType,
    chartRef,
    seriesRef,
    candlesDataRef,
    onPriceChange,
    onViewportUpdate,
    onHistoryLoad,
  ]);

  const handleLiveQuote = useCallback(
    (quote: QuoteModel) => {
      if (!seriesRef.current || candlesDataRef.current.length === 0) return;

      const price = Number(quote.price);
      if (Number.isNaN(price) || price <= 0) return;

      onPriceChange?.(price);
      applyLiveQuoteToSeries(
        seriesRef.current,
        candlesDataRef.current,
        quote,
        chartType
      );
    },
    [chartType, seriesRef, candlesDataRef, onPriceChange]
  );

  useMarketStream({
    symbol: cleanSymbol,
    onPriceUpdate: handleLiveQuote,
    enabled: !loading && !sparkline && !isReplayMode,
  });

  useEffect(() => {
    if (loading || !seriesRef.current || candlesDataRef.current.length === 0) {
      return;
    }

    const fullCandles = candlesDataRef.current;
    const clampedIndex = Math.max(0, Math.min(fullCandles.length - 1, replayIndex));
    const displayCandles = isReplayMode
      ? isReplaySelecting
        ? buildReplayCandles(
            fullCandles,
            clampedIndex,
            replayPastelUpColor ?? 'rgba(34, 197, 94, 0.25)',
            replayPastelDownColor ?? 'rgba(244, 63, 94, 0.25)'
          )
        : fullCandles.slice(0, clampedIndex + 1)
      : fullCandles;

    applySeriesData(seriesRef.current, displayCandles, chartType);
    const latestCandle = isReplayMode
      ? fullCandles[clampedIndex]
      : fullCandles[fullCandles.length - 1];
    const firstCandle = fullCandles[0];
    onPriceChange?.(latestCandle.close, firstCandle.open);
    onViewportUpdate?.();
  }, [
    loading,
    isReplayMode,
    isReplaySelecting,
    replayIndex,
    replayPastelUpColor,
    replayPastelDownColor,
    chartType,
    seriesRef,
    candlesDataRef,
    onPriceChange,
    onViewportUpdate,
  ]);

  useEffect(() => {
    if (!chartRef.current || candlesDataRef.current.length === 0) return;

    const candles = candlesDataRef.current;
    const latestTimestamp = candles[candles.length - 1].time as number;

    if (selectedRange === 'ALL') {
      chartRef.current.timeScale().fitContent();
    } else {
      const fromTimestamp = getFromTimestampForRange(
        selectedRange,
        latestTimestamp
      );
      chartRef.current.timeScale().setVisibleRange({
        from: fromTimestamp as UTCTimestamp,
        to: latestTimestamp as UTCTimestamp,
      });
    }

    onViewportUpdate?.();
  }, [selectedRange, chartRef, candlesDataRef, onViewportUpdate]);

  return { loading };
}
