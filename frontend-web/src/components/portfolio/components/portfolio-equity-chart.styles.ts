// src/components/portfolio/components/portfolio-equity-chart.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {
  ColorType,
  DeepPartial,
  LineData,
  TimeChartOptions,
  UTCTimestamp,
} from 'lightweight-charts';
import { EquityPoint } from '@/lib/api/tradeApi';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style / série pour PortfolioEquityChart
 * ========================================================================== */

export interface ResolvedPortfolioEquityChartTheme {
  isPositive: boolean;
  lineColor: string;
  topColor: string;
  bottomColor: string;
  chartBg: string;
  textColor: string;
  gridColor: string;
  borderColor: string;
  equityLabelThemeStyle: TextStyle;
  equityValueThemeStyle: TextStyle;
  chartWrapperThemeStyle: ViewStyle;
  canvasContainerStyle: React.CSSProperties;
}

export const DEFAULT_EQUITY_CHART_HEIGHT = 360;
export const DEFAULT_EQUITY_CHART_WIDTH = 600;

/**
 * Formate la valeur totale du portefeuille en chiffres tabulaires (`fr-FR`)
 * suivis du symbole `$`.
 */
export function formatPortfolioTotalValue(totalValue: number): string {
  const safeValue = Number.isFinite(totalValue) ? totalValue : 0;
  const formatted = safeValue.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} $`;
}

/**
 * Convertit, filtre, trie chronologiquement et déduplique par timestamp
 * les points de courbe d'équité (`EquityPoint[]`) pour `lightweight-charts`.
 */
export function normalizeEquityPoints(
  equityData: readonly EquityPoint[]
): LineData<UTCTimestamp>[] {
  if (!Array.isArray(equityData) || equityData.length === 0) {
    return [];
  }

  const parsedEntries: Array<{ time: number; value: number }> = [];

  for (const pt of equityData) {
    const timestampMs = new Date(pt.timestamp).getTime();
    const numericValue = Number(pt.value);

    if (!Number.isFinite(timestampMs) || !Number.isFinite(numericValue)) {
      continue;
    }

    parsedEntries.push({
      time: Math.floor(timestampMs / 1000),
      value: numericValue,
    });
  }

  parsedEntries.sort((a, b) => a.time - b.time);

  const uniqueMap = new Map<number, number>();
  for (const entry of parsedEntries) {
    uniqueMap.set(entry.time, entry.value);
  }

  return Array.from(uniqueMap.entries()).map(([time, value]) => ({
    time: time as UTCTimestamp,
    value,
  }));
}

/** Construit la configuration de base du graphique d'équité `lightweight-charts`. */
export function buildEquityChartOptions(params: {
  width: number;
  height: number;
  chartBg: string;
  textColor: string;
  gridColor: string;
  borderColor: string;
}): DeepPartial<TimeChartOptions> {
  return {
    width: params.width,
    height: params.height,
    layout: {
      background: { type: ColorType.Solid, color: params.chartBg },
      textColor: params.textColor,
      fontSize: 12,
    },
    grid: {
      vertLines: { color: params.gridColor },
      horzLines: { color: params.gridColor },
    },
    timeScale: {
      borderColor: params.borderColor,
      timeVisible: true,
    },
    rightPriceScale: {
      borderColor: params.borderColor,
    },
  };
}

/**
 * Résout les couleurs, dégradés et styles thématiques de
 * `PortfolioEquityChart`.
 */
export function resolvePortfolioEquityChartTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
  totalPnL: number;
  height: number;
}): ResolvedPortfolioEquityChartTheme {
  const { colors, primitives, isDark, totalPnL, height } = params;

  const isPositive = Number.isFinite(totalPnL) ? totalPnL >= 0 : true;
  const lineColor = isPositive
    ? colors['colors_badge_up']
    : colors['colors_badge_down'];
  const topColor = isPositive
    ? 'rgba(34, 197, 94, 0.35)'
    : 'rgba(239, 68, 68, 0.35)';
  const bottomColor = 'rgba(0, 0, 0, 0.0)';

  const chartBg = colors['colors_bg_secondary'];
  const textColor = colors['colors_text_secondary'];
  const gridColor = isDark
    ? 'rgba(255, 255, 255, 0.05)'
    : 'rgba(0, 0, 0, 0.05)';
  const borderColor = colors['colors_divider_text'];

  const valueFontSize =
    primitives['typography_font size_font-size-32'] ?? 32;

  return {
    isPositive,
    lineColor,
    topColor,
    bottomColor,
    chartBg,
    textColor,
    gridColor,
    borderColor,
    equityLabelThemeStyle: {
      color: textColor,
    },
    equityValueThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: valueFontSize,
    },
    chartWrapperThemeStyle: {
      minHeight: height,
    },
    canvasContainerStyle: {
      width: '100%',
      height: '100%',
      position: 'absolute',
      inset: 0,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const portfolioEquityChartStyles = StyleSheet.create({
  container: {
    flex: 2.6,
    justifyContent: 'space-between',
    width: '100%',
  } as ViewStyle,
  equityHeader: {
    marginBottom: 8,
  } as ViewStyle,
  equityLabel: {
    fontWeight: '700',
    letterSpacing: 0.6,
  } as TextStyle,
  equityValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 6,
    flexWrap: 'wrap',
  } as ViewStyle,
  equityValueText: {
    fontWeight: '800',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  chartWrapper: {
    flex: 1,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 8,
  } as ViewStyle,
});
