// components/table/market-overview-table.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes de colonnes & Helpers de style pour MarketOverviewTable
 * ========================================================================== */

export type MarketOverviewColumnKey =
  | 'asset'
  | 'chart'
  | 'price'
  | 'change'
  | 'volume';

export interface MarketOverviewColumnConfig {
  key: MarketOverviewColumnKey;
  label: string;
}

export interface ResolvedMarketOverviewTableTheme {
  containerThemeStyle: ViewStyle;
  headerRowThemeStyle: ViewStyle;
  headerCellThemeStyle: TextStyle;
}

export const MARKET_OVERVIEW_COLUMNS: readonly MarketOverviewColumnConfig[] = [
  { key: 'asset', label: 'Actif' },
  { key: 'chart', label: 'Tendance 7j' },
  { key: 'price', label: 'Prix' },
  { key: 'change', label: '24h %' },
  { key: 'volume', label: 'Volume 24h' },
] as const;

/**
 * Résout les styles dynamiques du conteneur et de l'en-tête de
 * `MarketOverviewTable` à partir des tokens `colors` et `primitives`.
 */
export function resolveMarketOverviewTableTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedMarketOverviewTableTheme {
  const containerRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 12;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const headerFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_button_outline-border'],
      borderRadius: containerRadius,
      borderWidth: thinBorderWidth,
    },
    headerRowThemeStyle: {
      borderBottomColor: colors['colors_divider_text'],
      borderBottomWidth: thinBorderWidth,
      paddingVertical,
      paddingHorizontal,
    },
    headerCellThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: headerFontSize,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketOverviewTableStyles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  } as ViewStyle,
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  headerCell: {
    fontWeight: '600',
    letterSpacing: -0.2,
  } as TextStyle,
  assetColumn: {
    flex: 2.4,
    flexBasis: 0,
  } as TextStyle,
  chartColumn: {
    flex: 2,
    flexBasis: 0,
    minWidth: 140,
  } as TextStyle,
  priceColumn: {
    flex: 1.4,
    flexBasis: 0,
    textAlign: 'right',
  } as TextStyle,
  changeColumn: {
    flex: 1.2,
    flexBasis: 0,
    minWidth: 88,
    textAlign: 'right',
  } as TextStyle,
  volumeColumn: {
    flex: 1.6,
    flexBasis: 0,
    textAlign: 'right',
  } as TextStyle,
});

export const COLUMN_STYLE_BY_KEY: Record<MarketOverviewColumnKey, TextStyle> = {
  asset: marketOverviewTableStyles.assetColumn,
  chart: marketOverviewTableStyles.chartColumn,
  price: marketOverviewTableStyles.priceColumn,
  change: marketOverviewTableStyles.changeColumn,
  volume: marketOverviewTableStyles.volumeColumn,
};
