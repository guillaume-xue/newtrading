// components/features/market/components/market-index-card.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour MarketIndexCard
 * ========================================================================== */

export type CardType = 'index' | 'stock' | 'crypto';

export interface ResolvedMarketIndexCardTheme {
  cardThemeStyle: ViewStyle;
  amountColumnThemeStyle: ViewStyle;
  amountTextThemeStyle: TextStyle;
  pointsRowThemeStyle: ViewStyle;
  pointsValueThemeStyle: TextStyle;
  pointsUnitThemeStyle: TextStyle;
  chartWrapperThemeStyle: ViewStyle;
  chartLineColor: string;
  chartTopColor: string;
  chartBottomColor: string;
  effectiveThemeMode: 'dark' | 'light';
}

/** Parse une variation numérique ou textuelle (ex. `"+1,25%"`) en `number` ou `NaN`. */
export function parseCardNumericChange(changePercent: number | string): number {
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
export function resolveCardIsPositiveChange(numericChange: number): boolean {
  return !Number.isNaN(numericChange) ? numericChange >= 0 : true;
}

/** Formate la valeur en points (`1 234,56`) si numérique. */
export function formatCardPoints(points: number | string): string {
  if (typeof points === 'number') {
    const safePoints = Number.isFinite(points) ? points : 0;
    return safePoints.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return points;
}

/** Formate le montant équivalent (`2 283,10$`) si numérique. */
export function formatCardEquivalentAmount(
  equivalentAmount: number | string
): string {
  if (typeof equivalentAmount === 'number') {
    const safeAmount = Number.isFinite(equivalentAmount) ? equivalentAmount : 0;
    return `${safeAmount.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}$`;
  }
  return equivalentAmount;
}

/**
 * Résout les styles dynamiques et couleurs de sparkline de `MarketIndexCard`
 * à partir des tokens `colors` et `primitives`.
 */
export function resolveMarketIndexCardTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
  isPositive: boolean;
}): ResolvedMarketIndexCardTheme {
  const { colors, primitives, isDark, isPositive } = params;

  const cardRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const cardPadding =
    primitives['spacing & layout_padding & margin_space-6'] ?? 24;
  const cardGap =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const smallGap =
    primitives['spacing & layout_padding & margin_space-1'] ?? 4;
  const chartRadius =
    primitives['spacing & layout_border radius_radius-sm'] ?? 4;

  const amountFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const amountLineHeight =
    primitives['typography_line height_line-height-16'] ?? 16;
  const pointsFontSize =
    primitives['typography_font size_font-size-24'] ?? 24;
  const pointsLineHeight =
    primitives['typography_line height_line-height-32'] ?? 32;
  const unitFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;
  const unitLineHeight =
    primitives['typography_line height_line-height-16'] ?? 16;

  return {
    effectiveThemeMode: isDark ? 'dark' : 'light',
    chartLineColor: isPositive
      ? colors['colors_button_buy']
      : colors['colors_button_sell'],
    chartTopColor: isPositive
      ? 'rgba(5, 150, 105, 0.25)'
      : 'rgba(220, 38, 38, 0.25)',
    chartBottomColor: isPositive
      ? 'rgba(5, 150, 105, 0.0)'
      : 'rgba(220, 38, 38, 0.0)',
    cardThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_button_outline-border'],
      borderRadius: cardRadius,
      borderWidth: thinBorderWidth,
      padding: cardPadding,
      gap: cardGap,
    },
    amountColumnThemeStyle: {
      gap: smallGap,
    },
    amountTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: amountFontSize,
      lineHeight: amountLineHeight,
    },
    pointsRowThemeStyle: {
      gap: smallGap,
    },
    pointsValueThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: pointsFontSize,
      lineHeight: pointsLineHeight,
    },
    pointsUnitThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: unitFontSize,
      lineHeight: unitLineHeight,
    },
    chartWrapperThemeStyle: {
      marginTop: smallGap,
      borderRadius: chartRadius,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketIndexCardStyles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 480,
  } as ViewStyle,
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  amountColumn: {
    alignItems: 'flex-start',
  } as ViewStyle,
  amountText: {
    fontWeight: '700',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  } as ViewStyle,
  pointsValue: {
    fontWeight: '800',
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  pointsUnit: {
    fontWeight: '500',
  } as TextStyle,
  chartWrapper: {
    width: '100%',
    height: 128,
    overflow: 'hidden',
  } as ViewStyle,
});
