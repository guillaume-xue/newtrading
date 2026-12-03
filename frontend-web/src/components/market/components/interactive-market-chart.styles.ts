// src/components/features/market/components/interactive-market-chart.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers chromatiques / de style pour InteractiveMarketChart
 * ========================================================================== */

export type ChartDisplaySwitchMode = 'left' | 'right';

export interface ResolvedInteractiveChartTheme {
  effectiveThemeMode: 'dark' | 'light';
  lineColor: string;
  topColor: string;
  bottomColor: string;
  activeBorderColor: string;
  expandButtonThemeStyle: ViewStyle;
  expandIconCssStyle: React.CSSProperties;
  selectedRangeButtonStyle: ViewStyle;
  selectedRangeLabelStyle: TextStyle;
  unselectedRangeLabelStyle: TextStyle;
}

/** Convertit une variation numérique ou textuelle (ex. `"+1,25%"`) en `number` ou `null`. */
export function parseNumericChange(
  changePercent?: number | string | null
): number | null {
  if (typeof changePercent === 'number') {
    return Number.isFinite(changePercent) ? changePercent : null;
  }
  if (changePercent != null) {
    const cleaned = String(changePercent)
      .replace(',', '.')
      .replace('%', '')
      .trim();
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Détermine si la tendance de variation est positive (`true` par défaut si indisponible). */
export function resolveIsPositiveChange(numericChange: number | null): boolean {
  return numericChange !== null ? numericChange >= 0 : true;
}

/** Convertit un filtre et une opacité en `React.CSSProperties` pour `next/image`. */
export function toExpandIconCssStyle(
  isDark: boolean,
  opacity = 0.8
): React.CSSProperties {
  const filter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';
  return { filter, opacity } as React.CSSProperties;
}

/**
 * Résout les couleurs de série, bordures et styles des contrôles de
 * `InteractiveMarketChart` selon le thème actif et la variation.
 */
export function resolveInteractiveChartTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
  changePercent?: number | string;
}): ResolvedInteractiveChartTheme {
  const { colors, primitives, isDark, changePercent } = params;

  const numericChange = parseNumericChange(changePercent);
  const isPositive = resolveIsPositiveChange(numericChange);
  const hasExplicitChange = changePercent != null;

  const lineColor = !hasExplicitChange
    ? colors['colors_badge_primary-action-bg']
    : isPositive
      ? colors['colors_button_buy']
      : colors['colors_button_sell'];

  const topColor = !hasExplicitChange
    ? isDark
      ? 'rgba(37, 99, 235, 0.35)'
      : 'rgba(37, 99, 235, 0.2)'
    : isPositive
      ? 'rgba(5, 150, 105, 0.25)'
      : 'rgba(220, 38, 38, 0.25)';

  const bottomColor = !hasExplicitChange
    ? 'rgba(37, 99, 235, 0.0)'
    : isPositive
      ? 'rgba(5, 150, 105, 0.0)'
      : 'rgba(220, 38, 38, 0.0)';

  const activeBorderColor =
    colors['colors_button_outline-border'] ??
    colors['colors_divider_text'] ??
    (isDark ? '#30363D' : '#CBD5E1');

  const expandRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;

  return {
    effectiveThemeMode: isDark ? 'dark' : 'light',
    lineColor,
    topColor,
    bottomColor,
    activeBorderColor,
    expandButtonThemeStyle: {
      backgroundColor: colors['colors_button_ghost'],
      borderColor: activeBorderColor,
      borderRadius: expandRadius,
    },
    expandIconCssStyle: toExpandIconCssStyle(isDark, 0.8),
    selectedRangeButtonStyle: {
      backgroundColor: colors['colors_bg_primary'],
      borderColor: activeBorderColor,
      borderWidth: 1,
    },
    selectedRangeLabelStyle: {
      color: colors['colors_text_primary'],
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
    unselectedRangeLabelStyle: {
      color: colors['colors_text_secondary'],
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const interactiveMarketChartStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    justifyContent: 'space-between',
  } as ViewStyle,
  chartViewport: {
    flex: 1,
    width: '100%',
    minHeight: 0,
  } as ViewStyle,
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    paddingTop: 8,
    paddingHorizontal: 8,
    gap: 12,
    rowGap: 8,
    flexShrink: 0,
    minHeight: 52,
  } as ViewStyle,
  rangeButtonsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    rowGap: 6,
    flexWrap: 'wrap',
    flexShrink: 1,
  } as ViewStyle,
  rangeBtn: {
    minWidth: 44,
    height: 36,
  } as ViewStyle,
  displayControlsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
  } as ViewStyle,
  expandBtn: {
    width: 44,
    height: 44,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  } as ViewStyle,
});
