// portfolio-table.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes de colonnes & Helpers de style pour PortfolioTable
 * ========================================================================== */

export type PortfolioTableColumnKey =
  | 'asset'
  | 'avgPrice'
  | 'currentPrice'
  | 'valuation'
  | 'pnlAmount'
  | 'pnlPercent'
  | 'action';

export interface PortfolioTableColumnConfig {
  key: PortfolioTableColumnKey;
  label: string;
}

export interface ResolvedPortfolioTableTheme {
  containerThemeStyle: ViewStyle;
  headerRowThemeStyle: ViewStyle;
  headerCellThemeStyle: TextStyle;
}

export const PORTFOLIO_TABLE_COLUMNS: readonly PortfolioTableColumnConfig[] = [
  { key: 'asset', label: 'ACTIF / TICKER' },
  { key: 'avgPrice', label: 'PRIX MOYEN (PRU)' },
  { key: 'currentPrice', label: 'COURS ACTUEL' },
  { key: 'valuation', label: 'QUANTITÉ / VALORISATION' },
  { key: 'pnlAmount', label: 'P&L NON RÉALISÉ ($)' },
  { key: 'pnlPercent', label: 'P&L (%)' },
  { key: 'action', label: 'ACTION' },
] as const;

/**
 * Résout les styles dynamiques du conteneur et de l'en-tête de
 * `PortfolioTable` à partir des tokens `colors` et `primitives`.
 */
export function resolvePortfolioTableTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedPortfolioTableTheme {
  const bgCard = colors['colors_bg_secondary'];
  const borderCard = colors['colors_divider_text'];
  const textHeader = colors['colors_text_primary'];

  const cardRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const headerPadding =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const headerFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;

  return {
    containerThemeStyle: {
      backgroundColor: bgCard,
      borderColor: borderCard,
      borderRadius: cardRadius,
      borderWidth: thinBorderWidth,
    },
    headerRowThemeStyle: {
      borderBottomColor: borderCard,
      paddingVertical: headerPadding,
      paddingHorizontal: headerPadding,
      borderBottomWidth: thinBorderWidth,
    },
    headerCellThemeStyle: {
      color: textHeader,
      fontSize: headerFontSize,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const portfolioTableStyles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  } as ViewStyle,
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  headerCell: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  colAsset: {
    flex: 2.2,
  } as TextStyle,
  colAvgPrice: {
    flex: 1.5,
  } as TextStyle,
  colCurrentPrice: {
    flex: 1.5,
  } as TextStyle,
  colValuation: {
    flex: 1.8,
  } as TextStyle,
  colPnlAmount: {
    flex: 1.5,
  } as TextStyle,
  colPnlPercent: {
    flex: 1.2,
  } as TextStyle,
  colAction: {
    flex: 1,
    textAlign: 'right',
  } as TextStyle,
});

export const PORTFOLIO_COLUMN_STYLE_BY_KEY: Record<
  PortfolioTableColumnKey,
  TextStyle
> = {
  asset: portfolioTableStyles.colAsset,
  avgPrice: portfolioTableStyles.colAvgPrice,
  currentPrice: portfolioTableStyles.colCurrentPrice,
  valuation: portfolioTableStyles.colValuation,
  pnlAmount: portfolioTableStyles.colPnlAmount,
  pnlPercent: portfolioTableStyles.colPnlPercent,
  action: portfolioTableStyles.colAction,
};
