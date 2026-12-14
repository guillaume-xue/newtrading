// components/features/market/components/market-overview-row.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour MarketOverviewRow
 * ========================================================================== */

export interface ResolvedMarketOverviewRowTheme {
  effectiveThemeMode: 'dark' | 'light';
  rowThemeStyle: ViewStyle;
  priceTextThemeStyle: TextStyle;
  volumeTextThemeStyle: TextStyle;
  sparklineLineColor: string;
  sparklineTopColor: string;
  sparklineBottomColor: string;
}

/** Convertit une variation en `number` ou `NaN` si non parsable. */
export function parseOverviewNumericChange(
  changePercent: number | string
): number {
  if (typeof changePercent === 'number') {
    return Number.isFinite(changePercent) ? changePercent : NaN;
  }
  const cleaned = String(changePercent)
    .replace(',', '.')
    .replace('%', '')
    .trim();
  return parseFloat(cleaned);
}

/** Détermine si la variation est positive (`true` par défaut si non numérique). */
export function resolveOverviewIsPositive(numericChange: number): boolean {
  return !Number.isNaN(numericChange) ? numericChange >= 0 : true;
}

/** Formate un prix numérique en dollars au format `fr-FR` (`185,20 $`). */
export function formatOverviewPrice(price: number | string): string {
  if (typeof price === 'number') {
    const safePrice = Number.isFinite(price) ? price : 0;
    return `${safePrice.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} $`;
  }
  return price;
}

/**
 * Résout les styles de ligne, typographies et couleurs de sparkline de
 * `MarketOverviewRow` selon le thème actif et la tendance.
 */
export function resolveMarketOverviewRowTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
  isPositive: boolean;
}): ResolvedMarketOverviewRowTheme {
  const { colors, primitives, isDark, isPositive } = params;

  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const cellFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const cellLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    effectiveThemeMode: isDark ? 'dark' : 'light',
    sparklineLineColor: isPositive
      ? colors['colors_button_buy']
      : colors['colors_button_sell'],
    sparklineTopColor: isPositive
      ? 'rgba(5, 150, 105, 0.25)'
      : 'rgba(220, 38, 38, 0.25)',
    sparklineBottomColor: isPositive
      ? 'rgba(5, 150, 105, 0.0)'
      : 'rgba(220, 38, 38, 0.0)',
    rowThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderBottomColor: colors['colors_divider_text'],
      paddingVertical,
      paddingHorizontal,
      borderBottomWidth: thinBorderWidth,
    },
    priceTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: cellFontSize,
      lineHeight: cellLineHeight,
    },
    volumeTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: cellFontSize,
      lineHeight: cellLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketOverviewRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 80,
  } as ViewStyle,
  colAsset: {
    flex: 2.4,
    flexBasis: 0,
  } as ViewStyle,
  colTrendChart: {
    flex: 2,
    flexBasis: 0,
    minWidth: 140,
    height: 52,
    alignItems: 'stretch',
    overflow: 'hidden',
  } as ViewStyle,
  colPrice: {
    flex: 1.4,
    flexBasis: 0,
    alignItems: 'flex-end',
  } as ViewStyle,
  colChange: {
    flex: 1.2,
    flexBasis: 0,
    minWidth: 88,
    alignItems: 'flex-end',
  } as ViewStyle,
  changeValue: {
    alignSelf: 'flex-end',
  } as ViewStyle,
  colVolume: {
    flex: 1.6,
    flexBasis: 0,
    alignItems: 'flex-end',
  } as ViewStyle,
  priceText: {
    fontWeight: '700',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  volumeText: {
    fontWeight: '700',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
