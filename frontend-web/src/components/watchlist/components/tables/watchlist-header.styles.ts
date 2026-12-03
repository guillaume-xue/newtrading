// components/table/watchlist-header.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes de colonnes & Helpers de style pour WatchlistHeader
 * ========================================================================== */

export type WatchlistHeaderColumnKey =
  | 'symbol'
  | 'last'
  | 'changeAmount'
  | 'changePercent';

export interface WatchlistHeaderColumnConfig {
  key: WatchlistHeaderColumnKey;
  label: string;
}

export interface ResolvedWatchlistHeaderTheme {
  headerRowThemeStyle: ViewStyle;
  headerTextThemeStyle: TextStyle;
}

export const WATCHLIST_HEADER_COLUMNS: readonly WatchlistHeaderColumnConfig[] = [
  { key: 'symbol', label: 'Symbole' },
  { key: 'last', label: 'Dernier' },
  { key: 'changeAmount', label: 'Chg' },
  { key: 'changePercent', label: 'Chg %' },
] as const;

/**
 * Résout les styles dynamiques d'en-tête de `WatchlistHeader` à partir des
 * tokens `colors` et `primitives` du thème actif.
 */
export function resolveWatchlistHeaderTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedWatchlistHeaderTheme {
  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const headerFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;

  return {
    headerRowThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'] ?? '#FFFFFF',
      borderBottomColor: colors['colors_divider_text'] ?? '#E5E7EB',
      paddingVertical,
      paddingHorizontal,
      borderBottomWidth: thinBorderWidth,
    },
    headerTextThemeStyle: {
      color: colors['colors_text_primary'] ?? '#0B0F19',
      fontSize: headerFontSize,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const watchlistHeaderStyles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  headerText: {
    fontWeight: '700',
    letterSpacing: -0.2,
  } as TextStyle,
  colSymbol: {
    flex: 1.2,
    textAlign: 'left',
  } as TextStyle,
  colNumber: {
    flex: 1,
    textAlign: 'right',
  } as TextStyle,
});

export const WATCHLIST_COLUMN_STYLE_BY_KEY: Record<
  WatchlistHeaderColumnKey,
  TextStyle
> = {
  symbol: watchlistHeaderStyles.colSymbol,
  last: watchlistHeaderStyles.colNumber,
  changeAmount: watchlistHeaderStyles.colNumber,
  changePercent: watchlistHeaderStyles.colNumber,
};
