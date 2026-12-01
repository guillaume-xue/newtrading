// components/features/market/components/market-ticker-item.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour MarketTickerItem
 * ========================================================================== */

export interface ResolvedMarketTickerItemThemeStyle {
  containerThemeStyle: ViewStyle;
  nameThemeStyle: TextStyle;
  priceThemeStyle: TextStyle;
}

/**
 * Formate un prix numérique selon le nombre de décimales demandé (`fr-FR`),
 * ou retourne directement la valeur textuelle fournie.
 */
export function formatTickerItemPrice(
  price: number | string,
  priceDecimals: number
): string {
  if (typeof price === 'number') {
    const safePrice = Number.isFinite(price) ? price : 0;
    return safePrice.toLocaleString('fr-FR', {
      minimumFractionDigits: priceDecimals,
      maximumFractionDigits: priceDecimals,
    });
  }
  return price;
}

/**
 * Résout les styles dynamiques de `MarketTickerItem` à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolveMarketTickerItemThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedMarketTickerItemThemeStyle {
  const containerGap =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const textFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const textLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    containerThemeStyle: {
      gap: containerGap,
    },
    nameThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: textFontSize,
      lineHeight: textLineHeight,
    },
    priceThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: textFontSize,
      lineHeight: textLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketTickerItemStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  name: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  price: {
    fontWeight: '600',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
