// components/features/market/components/market-cash-info.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour MarketCashInfo
 * ========================================================================== */

export interface ResolvedMarketCashInfoThemeStyle {
  containerThemeStyle: ViewStyle;
  labelThemeStyle: TextStyle;
  amountThemeStyle: TextStyle;
}

/**
 * Formate un montant numérique en chaîne lisible (`100 000,00 $`) ou retourne
 * directement la valeur textuelle fournie.
 */
export function formatCashAmount(
  amount: number | string,
  currency: string,
  decimals: number
): string {
  if (typeof amount === 'number') {
    const safeAmount = Number.isFinite(amount) ? amount : 0;
    const formattedNumber = safeAmount.toLocaleString('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${formattedNumber} ${currency}`;
  }
  return amount;
}

/**
 * Résout les styles dynamiques de `MarketCashInfo` à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolveMarketCashInfoThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedMarketCashInfoThemeStyle {
  const containerGap =
    primitives['spacing & layout_padding & margin_space-1'] ?? 4;
  const labelFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;
  const labelLineHeight =
    primitives['typography_line height_line-height-16'] ?? 16;
  const amountFontSize =
    primitives['typography_font size_font-size-16'] ?? 16;
  const amountLineHeight =
    primitives['typography_line height_line-height-24'] ?? 24;

  return {
    containerThemeStyle: {
      gap: containerGap,
    },
    labelThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: labelFontSize,
      lineHeight: labelLineHeight,
    },
    amountThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: amountFontSize,
      lineHeight: amountLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketCashInfoStyles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  } as ViewStyle,
  label: {
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: -0.2,
  } as TextStyle,
  amount: {
    fontWeight: '800',
    letterSpacing: -0.3,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
