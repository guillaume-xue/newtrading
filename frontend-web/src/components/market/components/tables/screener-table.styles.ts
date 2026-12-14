// screener-table.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes & Helpers pour ScreenerTable
 * ========================================================================== */

export interface ScreenerItem {
  id: string;
  name: string;
  symbol: string;
  category: 'ACTIONS' | 'CRYPTO' | 'INDICES';
  avgPrice: number;
  currentPrice: number;
  quantity: number;
  unrealizedPnL: number;
  pnlPercent: number;
}

export type SortField = 'name' | 'currentPrice' | 'pnlPercent' | 'unrealizedPnL';
export type SortOrder = 'asc' | 'desc';

export type ScreenerHeaderColumnKey =
  | 'asset'
  | 'pru'
  | 'currentPrice'
  | 'valuation'
  | 'pnlDollar'
  | 'pnlPercent'
  | 'action';

export interface ScreenerHeaderColumnConfig {
  key: ScreenerHeaderColumnKey;
  label: string;
  sortField?: SortField;
}

export interface ResolvedScreenerTableTheme {
  textPrimary: string;
  textMuted: string;
  borderColor: string;
  headerRowThemeStyle: ViewStyle;
  headerTextThemeStyle: TextStyle;
  sortIndicatorThemeStyle: TextStyle;
  skeletonRowThemeStyle: ViewStyle;
  emptyTextThemeStyle: TextStyle;
  dataRowThemeStyle: ViewStyle;
  numericValueThemeStyle: TextStyle;
  subTextThemeStyle: TextStyle;
  actionButtonLabelStyle: TextStyle;
  actionButtonStyle: ViewStyle;
}

export const SKELETON_ROW_COUNT = 6;
export const SKELETON_ROWS: readonly number[] = Array.from(
  { length: SKELETON_ROW_COUNT },
  (_, index) => index + 1
);

export const SCREENER_COLUMNS: readonly ScreenerHeaderColumnConfig[] = [
  { key: 'asset', label: 'ACTIF / TICKER', sortField: 'name' },
  { key: 'pru', label: 'PRIX MOYEN (PRU)' },
  { key: 'currentPrice', label: 'COURS ACTUEL', sortField: 'currentPrice' },
  { key: 'valuation', label: 'QUANTITÉ / VALORISATION' },
  { key: 'pnlDollar', label: 'P&L NON RÉALISÉ ($)', sortField: 'unrealizedPnL' },
  { key: 'pnlPercent', label: 'P&L (%)', sortField: 'pnlPercent' },
  { key: 'action', label: 'ACTION' },
] as const;

/**
 * Formate un montant monétaire en chiffres tabulaires (`fr-FR`).
 */
export function formatScreenerPrice(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return `${safe.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/**
 * Formate un P&L monétaire avec signe explicite (`+` / `-`).
 */
export function formatScreenerCurrencyPnL(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  const sign = safe >= 0 ? '+' : '';
  return `${sign}${safe.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/**
 * Formate la quantité détenue avec libellé `Actions`.
 */
export function formatScreenerQuantity(quantity: number): string {
  const safeQuantity = Number.isFinite(quantity) ? quantity : 0;
  const formatted = safeQuantity.toLocaleString('fr-FR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${formatted} Actions`;
}

/**
 * Calcule la valorisation totale d'une ligne (`quantity * currentPrice`).
 */
export function computeScreenerValuation(
  quantity: number,
  currentPrice: number
): number {
  const safeQty = Number.isFinite(quantity) ? quantity : 0;
  const safePrice = Number.isFinite(currentPrice) ? currentPrice : 0;
  return safeQty * safePrice;
}

/**
 * Résout les styles dynamiques de `ScreenerTable` à partir des tokens
 * `colors` et `primitives`.
 */
export function resolveScreenerTableTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedScreenerTableTheme {
  const textPrimary = colors['colors_text_primary'];
  const textMuted = colors['colors_text_secondary'];
  const borderColor = colors['colors_divider_text'];
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;

  return {
    textPrimary,
    textMuted,
    borderColor,
    headerRowThemeStyle: {
      borderBottomColor: borderColor,
      borderBottomWidth: thinBorderWidth,
    },
    headerTextThemeStyle: {
      color: textPrimary,
    },
    sortIndicatorThemeStyle: {
      color: textPrimary,
    },
    skeletonRowThemeStyle: {
      backgroundColor: colors['colors_bg_primary'],
      borderBottomColor: borderColor,
      borderBottomWidth: thinBorderWidth,
    },
    emptyTextThemeStyle: {
      color: textMuted,
    },
    dataRowThemeStyle: {
      borderBottomColor: borderColor,
      borderBottomWidth: thinBorderWidth,
    },
    numericValueThemeStyle: {
      color: textPrimary,
    },
    subTextThemeStyle: {
      color: textMuted,
    },
    actionButtonLabelStyle: {
      color: textPrimary,
      fontWeight: '600',
    },
    actionButtonStyle: {
      borderColor: colors['colors_button_outline-border'],
      backgroundColor: colors['colors_button_ghost'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const screenerTableStyles = StyleSheet.create({
  tableWrapper: {
    width: '100%',
    backgroundColor: 'transparent',
  } as ViewStyle,
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  } as ViewStyle,
  headerCell: {
    justifyContent: 'center',
  } as ViewStyle,
  headerText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  } as TextStyle,
  sortIndicator: {
    fontSize: 10,
  } as TextStyle,
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    minHeight: 56,
  } as ViewStyle,
  cell: {
    justifyContent: 'center',
  } as ViewStyle,
  colAsset: {
    flex: 2.2,
    flexBasis: 0,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 0,
  } as ViewStyle,
  tickerIconBox: {
    borderWidth: 0,
    backgroundColor: 'transparent',
    width: 32,
    height: 32,
    marginRight: 10,
  } as ViewStyle,
  colPru: {
    flex: 1.5,
    flexBasis: 0,
    alignItems: 'flex-end',
    paddingRight: 24,
  } as ViewStyle,
  colCurrentPrice: {
    flex: 1.5,
    flexBasis: 0,
    alignItems: 'flex-end',
    paddingRight: 24,
  } as ViewStyle,
  colValuation: {
    flex: 2.0,
    flexBasis: 0,
    alignItems: 'flex-end',
    paddingRight: 24,
  } as ViewStyle,
  colPnlDollar: {
    flex: 1.6,
    flexBasis: 0,
    alignItems: 'flex-end',
    paddingRight: 24,
  } as ViewStyle,
  colPnlPercent: {
    flex: 1.2,
    flexBasis: 0,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  colAction: {
    flex: 1.0,
    flexBasis: 0,
    alignItems: 'flex-end',
    paddingRight: 0,
  } as ViewStyle,
  numericValue: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.2,
  } as TextStyle,
  subText: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  badgeOverride: {
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  } as ViewStyle,
  actionBtn: {
    minWidth: 70,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
  } as ViewStyle,
  skeletonContainer: {
    paddingVertical: 8,
    gap: 8,
  } as ViewStyle,
  skeletonRow: {
    width: '100%',
    height: 52,
    borderRadius: 4,
  } as ViewStyle,
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 12,
  } as ViewStyle,
  emptyText: {
    fontSize: 14,
  } as TextStyle,
  retryBtn: {
    marginTop: 4,
  } as ViewStyle,
});

export const SCREENER_HEADER_CELL_STYLE_BY_KEY: Record<
  ScreenerHeaderColumnKey,
  ViewStyle
> = {
  asset: screenerTableStyles.colAsset,
  pru: screenerTableStyles.colPru,
  currentPrice: screenerTableStyles.colCurrentPrice,
  valuation: screenerTableStyles.colValuation,
  pnlDollar: screenerTableStyles.colPnlDollar,
  pnlPercent: screenerTableStyles.colPnlPercent,
  action: screenerTableStyles.colAction,
};
