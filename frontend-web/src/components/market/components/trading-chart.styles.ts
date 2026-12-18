// src/components/market/components/trading-chart.styles.ts
import React from 'react';
import {
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  CandlestickData,
  ColorType,
  DeepPartial,
  ISeriesApi,
  LineData,
  TimeChartOptions,
  UTCTimestamp,
} from 'lightweight-charts';
import { CandleModel, QuoteModel } from '@/lib/api/marketApi';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style / données pour TradingChart
 * ========================================================================== */

export type TradingChartSeriesApi =
  | ISeriesApi<'Candlestick'>
  | ISeriesApi<'Area'>;

export interface ResolvedTradingChartTheme {
  effectiveIsDark: boolean;
  resolvedLineColor: string;
  resolvedTopColor: string;
  resolvedBottomColor: string;
  chartBg: string;
  textColor: string;
  gridColor: string;
  borderColor: string;
  loadingIndicatorColor: string;
  replayCutLineColor: string;
  replayPastelUpColor: string;
  replayPastelDownColor: string;
  containerThemeStyle: ViewStyle;
  overlayThemeStyle: ViewStyle;
  canvasContainerStyle: React.CSSProperties;
}

const MILLISECONDS_THRESHOLD = 1e11;

/** Nettoie un symbole d'actif en majuscules alphanumériques. */
export function sanitizeChartSymbol(symbol: string): string {
  return symbol.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

/** Convertit un timestamp numérique, chaîne numérique ou date ISO en secondes UNIX. */
export function toUnixSeconds(rawTimestamp: unknown): number | null {
  if (typeof rawTimestamp === 'number' && Number.isFinite(rawTimestamp)) {
    return rawTimestamp > MILLISECONDS_THRESHOLD
      ? Math.floor(rawTimestamp / 1000)
      : Math.floor(rawTimestamp);
  }

  if (typeof rawTimestamp === 'string') {
    const trimmed = rawTimestamp.trim();
    if (!trimmed) return null;
    const numeric = Number(trimmed);
    const hasDateSeparators = trimmed.includes('-') || trimmed.includes('T');
    if (!Number.isNaN(numeric) && !hasDateSeparators) {
      return numeric > MILLISECONDS_THRESHOLD
        ? Math.floor(numeric / 1000)
        : Math.floor(numeric);
    }
    const parsedMs = new Date(trimmed).getTime();
    return Number.isFinite(parsedMs) ? Math.floor(parsedMs / 1000) : null;
  }

  return null;
}

/**
 * Normalise, déduplique par timestamp et trie chronologiquement les bougies
 * renvoyées par l'API d'historique.
 */
export function normalizeMarketCandles(
  rawData: readonly CandleModel[]
): CandlestickData[] {
  const uniqueCandlesMap = new Map<number, CandlestickData>();

  for (const item of rawData) {
    const timeInSeconds = toUnixSeconds(item.timestamp);
    const open = Number(item.open);
    const high = Number(item.high);
    const low = Number(item.low);
    const close = Number(item.close);

    if (
      timeInSeconds === null ||
      Number.isNaN(close) ||
      close <= 0
    ) {
      continue;
    }

    uniqueCandlesMap.set(timeInSeconds, {
      time: timeInSeconds as UTCTimestamp,
      open: Number.isNaN(open) ? close : open,
      high: Number.isNaN(high) ? close : high,
      low: Number.isNaN(low) ? close : low,
      close,
    });
  }

  return Array.from(uniqueCandlesMap.values()).sort(
    (a, b) => (a.time as number) - (b.time as number)
  );
}

/** Injecte l'ensemble des bougies dans une série `Area` ou `Candlestick`. */
export function applySeriesData(
  series: TradingChartSeriesApi,
  candles: readonly CandlestickData[],
  chartType: 'candlestick' | 'area'
): void {
  if (chartType === 'area') {
    const areaData: LineData<UTCTimestamp>[] = candles.map((candle) => ({
      time: candle.time as UTCTimestamp,
      value: candle.close,
    }));
    (series as ISeriesApi<'Area'>).setData(areaData);
    return;
  }

  (series as ISeriesApi<'Candlestick'>).setData([...candles]);
}

/**
 * Prépare les bougies pour le mode Bar Replay :
 * - À gauche et jusqu'à `replayIndex` : bougies nettes et saturées.
 * - À droite de `replayIndex` : bougies conservées mais estompées (pastel vert/rose).
 */
export function buildReplayCandles(
  candles: readonly CandlestickData[],
  replayIndex: number,
  pastelUpColor: string,
  pastelDownColor: string
): CandlestickData[] {
  if (candles.length === 0) return [];
  const clampedIndex = Math.max(0, Math.min(candles.length - 1, replayIndex));

  return candles.map((candle, index) => {
    if (index <= clampedIndex) {
      return candle;
    }
    const isUp = candle.close >= candle.open;
    const fadedColor = isUp ? pastelUpColor : pastelDownColor;
    return {
      ...candle,
      color: fadedColor,
      borderColor: fadedColor,
      wickColor: fadedColor,
    };
  });
}

/** Met à jour la série graphique avec une cotation temps réel. */
export function applyLiveQuoteToSeries(
  series: TradingChartSeriesApi,
  candles: CandlestickData[],
  quote: QuoteModel,
  chartType: 'candlestick' | 'area'
): void {
  if (candles.length === 0) return;

  const price = Number(quote.price);
  if (Number.isNaN(price) || price <= 0) return;

  const lastIndex = candles.length - 1;
  const lastCandle = candles[lastIndex];
  const parsedSeconds = toUnixSeconds(quote.timestamp);
  const quoteTime = (
    parsedSeconds !== null ? parsedSeconds : (lastCandle.time as number)
  ) as UTCTimestamp;

  if (chartType === 'area') {
    const areaUpdate: LineData<UTCTimestamp> = {
      time:
        (quoteTime as number) >= (lastCandle.time as number)
          ? quoteTime
          : (lastCandle.time as UTCTimestamp),
      value: price,
    };
    (series as ISeriesApi<'Area'>).update(areaUpdate);
    return;
  }

  if ((quoteTime as number) > (lastCandle.time as number)) {
    const newCandle: CandlestickData = {
      time: quoteTime,
      open: price,
      high: price,
      low: price,
      close: price,
    };
    candles.push(newCandle);
    (series as ISeriesApi<'Candlestick'>).update(newCandle);
    return;
  }

  const updatedCandle: CandlestickData = {
    time: lastCandle.time,
    open: lastCandle.open,
    high: Math.max(lastCandle.high, price),
    low: Math.min(lastCandle.low, price),
    close: price,
  };
  candles[lastIndex] = updatedCandle;
  (series as ISeriesApi<'Candlestick'>).update(updatedCandle);
}

/** Construit les options d'interaction (`handleScroll` / `handleScale`) du graphique. */
export function resolveChartInteractionOptions(params: {
  isDrawingActive: boolean;
  hasInlineEditor: boolean;
  disableZoom: boolean;
  sparkline: boolean;
}): DeepPartial<TimeChartOptions> {
  const interactive =
    !params.isDrawingActive &&
    !params.hasInlineEditor &&
    !params.disableZoom &&
    !params.sparkline;

  return {
    handleScroll: interactive,
    handleScale: interactive,
  };
}

/** Construit la configuration de base d'une instance `lightweight-charts`. */
export function buildChartBaseOptions(params: {
  width: number;
  height: number;
  chartBg: string;
  textColor: string;
  gridColor: string;
  borderColor: string;
  sparkline: boolean;
  interactionOptions: DeepPartial<TimeChartOptions>;
}): DeepPartial<TimeChartOptions> {
  return {
    width: params.width,
    height: params.height,
    layout: {
      background: {
        type: ColorType.Solid,
        color: params.chartBg,
      },
      textColor: params.textColor,
      fontSize: 12,
      attributionLogo: false,
    },
    grid: {
      vertLines: { visible: !params.sparkline, color: params.gridColor },
      horzLines: { visible: !params.sparkline, color: params.gridColor },
    },
    timeScale: {
      visible: !params.sparkline,
      borderColor: params.borderColor,
      timeVisible: true,
    },
    rightPriceScale: {
      visible: !params.sparkline,
      borderColor: params.borderColor,
    },
    crosshair: {
      vertLine: { visible: !params.sparkline },
      horzLine: { visible: !params.sparkline },
    },
    ...params.interactionOptions,
  };
}

/** Résout l'ensemble des couleurs et styles thématiques de `TradingChart`. */
export function resolveTradingChartTheme(params: {
  colors: ThemeColors;
  isDark: boolean;
  themeMode?: 'dark' | 'light';
  lineColor?: string;
  topColor?: string;
  bottomColor?: string;
}): ResolvedTradingChartTheme {
  const effectiveIsDark =
    params.themeMode !== undefined ? params.themeMode === 'dark' : params.isDark;

  const resolvedLineColor =
    params.lineColor ?? params.colors['colors_badge_primary-action-bg'];
  const resolvedTopColor =
    params.topColor ??
    (effectiveIsDark
      ? 'rgba(37, 99, 235, 0.35)'
      : 'rgba(37, 99, 235, 0.2)');
  const resolvedBottomColor = params.bottomColor ?? 'rgba(37, 99, 235, 0.0)';

  const chartBg = params.colors['colors_bg_secondary'];
  const textColor = params.colors['colors_text_secondary'];
  const gridColor = effectiveIsDark
    ? 'rgba(255, 255, 255, 0.05)'
    : 'rgba(0, 0, 0, 0.05)';
  const borderColor = params.colors['colors_divider_text'];

  return {
    effectiveIsDark,
    resolvedLineColor,
    resolvedTopColor,
    resolvedBottomColor,
    chartBg,
    textColor,
    gridColor,
    borderColor,
    loadingIndicatorColor: params.colors['colors_badge_primary-action-bg'],
    replayCutLineColor: effectiveIsDark ? '#3B82F6' : '#2563EB',
    replayPastelUpColor: effectiveIsDark
      ? 'rgba(74, 222, 128, 0.25)'
      : 'rgba(34, 197, 94, 0.25)',
    replayPastelDownColor: effectiveIsDark
      ? 'rgba(251, 113, 133, 0.25)'
      : 'rgba(244, 63, 94, 0.25)',
    containerThemeStyle: {
      backgroundColor: chartBg,
    },
    overlayThemeStyle: {
      backgroundColor: effectiveIsDark
        ? 'rgba(11, 15, 25, 0.7)'
        : 'rgba(255, 255, 255, 0.7)',
    },
    canvasContainerStyle: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const tradingChartStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  } as ViewStyle,
  overlay: {
    position: 'absolute',
    inset: 0,
    zIndex: 25,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
});

export const replayCutLineStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  bottom: 28,
  width: 14,
  transform: 'translateX(-7px)',
  display: 'flex',
  justifyContent: 'center',
  zIndex: 15,
};

export const replayCutLineBarStyle: React.CSSProperties = {
  width: 2,
  height: '100%',
  pointerEvents: 'none',
};

export const replayCutBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  top: 8,
  left: '50%',
  transform: 'translateX(-50%)',
  width: 24,
  height: 24,
  borderRadius: 9999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#FFFFFF',
  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
};
