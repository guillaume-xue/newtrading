// src/components/portfolio/components/tables/portfolio-position-row.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour PortfolioPositionRow
 * ========================================================================== */

export interface ResolvedPortfolioPositionRowTheme {
  rowThemeStyle: ViewStyle;
  mainValueThemeStyle: TextStyle;
  subValueThemeStyle: TextStyle;
  actionButtonLabelStyle: TextStyle;
  actionButtonThemeStyle: ViewStyle;
}

/** Formate un montant numérique en dollars (`185,20 $`) ou retourne la chaîne fournie. */
export function formatPositionDollarValue(value: number | string): string {
  if (typeof value === 'number') {
    const safe = Number.isFinite(value) ? value : 0;
    const formatted = safe.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${formatted} $`;
  }
  return value;
}

/** Formate une quantité numérique (`12,0 Actions`) ou concatène l'unité à une chaîne. */
export function formatPositionQuantity(
  quantity: number | string,
  quantityUnit: string
): string {
  if (typeof quantity === 'number') {
    const safe = Number.isFinite(quantity) ? quantity : 0;
    const formatted = safe.toLocaleString('fr-FR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return `${formatted} ${quantityUnit}`;
  }
  return `${quantity} ${quantityUnit}`;
}

/**
 * Résout les styles dynamiques de `PortfolioPositionRow` à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolvePortfolioPositionRowTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedPortfolioPositionRowTheme {
  const textPrimary = colors['colors_text_primary'];
  const textSecondary = colors['colors_text_secondary'];
  const dividerColor = colors['colors_divider_text'];

  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;

  const mainFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const mainLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;
  const subFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;
  const subLineHeight =
    primitives['typography_line height_line-height-16'] ?? 16;

  return {
    rowThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderBottomColor: dividerColor,
      paddingVertical,
      paddingHorizontal,
      borderBottomWidth: thinBorderWidth,
    },
    mainValueThemeStyle: {
      color: textPrimary,
      fontSize: mainFontSize,
      lineHeight: mainLineHeight,
    },
    subValueThemeStyle: {
      color: textSecondary,
      fontSize: subFontSize,
      lineHeight: subLineHeight,
    },
    actionButtonLabelStyle: {
      color: textPrimary,
      fontWeight: '600',
    },
    actionButtonThemeStyle: {
      borderColor: colors['colors_button_outline-border'],
      backgroundColor: colors['colors_button_ghost'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const portfolioPositionRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
  } as ViewStyle,
  colAsset: {
    flex: 2.2,
    justifyContent: 'center',
  } as ViewStyle,
  colNumber: {
    flex: 1.5,
    alignItems: 'flex-start',
    justifyContent: 'center',
  } as ViewStyle,
  colValuation: {
    flex: 1.8,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 2,
  } as ViewStyle,
  colPnL: {
    flex: 1.5,
    alignItems: 'flex-start',
    justifyContent: 'center',
  } as ViewStyle,
  colBadge: {
    flex: 1.2,
    alignItems: 'flex-start',
    justifyContent: 'center',
  } as ViewStyle,
  colAction: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  } as ViewStyle,
  actionBtn: {
    minWidth: 70,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
  } as ViewStyle,
  mainValueText: {
    fontWeight: '700',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  subValueText: {
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
