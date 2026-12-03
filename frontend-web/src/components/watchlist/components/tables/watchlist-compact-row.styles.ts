// components/table/watchlist-compact-row.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour WatchlistCompactRow
 * ========================================================================== */

export interface ResolvedWatchlistCompactRowTheme {
  rowThemeStyle: ViewStyle;
  priceTextThemeStyle: TextStyle;
  trendTextThemeStyle: TextStyle;
}

/** Formate le dernier cours (`185,20`) si numérique, ou retourne la chaîne fournie. */
export function formatCompactLastPrice(lastPrice: number | string): string {
  if (typeof lastPrice === 'number') {
    const safe = Number.isFinite(lastPrice) ? lastPrice : 0;
    return safe.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return lastPrice;
}

/** Formate la variation absolue en chiffres tabulaires (`fr-FR`). */
export function formatCompactChangeAmount(changeAmount: number): string {
  const safe = Number.isFinite(changeAmount) ? changeAmount : 0;
  return safe.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Formate la variation en pourcentage suivie de `%` (`1,45%`). */
export function formatCompactChangePercent(changePercent: number): string {
  const safe = Number.isFinite(changePercent) ? changePercent : 0;
  const formatted = safe.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted}%`;
}

/**
 * Résout les styles dynamiques de `WatchlistCompactRow` à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolveWatchlistCompactRowTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isUp: boolean;
}): ResolvedWatchlistCompactRowTheme {
  const { colors, primitives, isUp } = params;

  const trendColor = isUp
    ? (colors['colors_badge_up-text'] ?? '#059669')
    : (colors['colors_badge_down-text'] ?? '#DC2626');

  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const compactFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;

  return {
    rowThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'] ?? '#FFFFFF',
      borderBottomColor: colors['colors_divider_text'] ?? '#E5E7EB',
      paddingVertical,
      paddingHorizontal,
      borderBottomWidth: thinBorderWidth,
    },
    priceTextThemeStyle: {
      color: colors['colors_text_primary'] ?? '#0B0F19',
      fontSize: compactFontSize,
    },
    trendTextThemeStyle: {
      color: trendColor,
      fontSize: compactFontSize,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const watchlistCompactRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  } as ViewStyle,
  symbolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1.2,
    gap: 6,
  } as ViewStyle,
  priceText: {
    flex: 1,
    fontWeight: '600',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  changeText: {
    flex: 1,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  changePercentText: {
    flex: 1,
    fontWeight: '700',
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
