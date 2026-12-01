// src/components/features/market/components/commodities-and-currencies-widget.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes & Helpers de style pour CommoditiesAndCurrenciesWidget
 * ========================================================================== */

export interface CommodityCurrencyItem {
  id: string;
  countryOrCategory: string;
  indexName: string;
  symbol: string;
  equivalentAmount: string;
  changePercent: number;
}

export interface ResolvedCommoditiesWidgetThemeStyle {
  containerThemeStyle: ViewStyle;
  titleThemeStyle: TextStyle;
  viewAllTextThemeStyle: TextStyle;
}

export const DEFAULT_COMMODITY_CURRENCY_ITEMS: readonly CommodityCurrencyItem[] = [
  {
    id: '1',
    countryOrCategory: 'ALLEMAGNE',
    indexName: 'DAX 40',
    symbol: 'DAX40',
    equivalentAmount: '2 283,10$',
    changePercent: 0.43,
  },
  {
    id: '2',
    countryOrCategory: 'ALLEMAGNE',
    indexName: 'DAX 40',
    symbol: 'DAX40',
    equivalentAmount: '2 283,10$',
    changePercent: 0.43,
  },
  {
    id: '3',
    countryOrCategory: 'ALLEMAGNE',
    indexName: 'DAX 40',
    symbol: 'DAX40',
    equivalentAmount: '2 283,10$',
    changePercent: 0.43,
  },
] as const;

/**
 * Résout les styles dynamiques du widget selon les tokens `colors` et
 * `primitives` du thème actif.
 */
export function resolveCommoditiesWidgetThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedCommoditiesWidgetThemeStyle {
  const containerRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const containerPadding =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const labelFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const labelLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_button_outline-border'],
      borderRadius: containerRadius,
      borderWidth: thinBorderWidth,
      padding: containerPadding,
      gap: containerPadding,
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: labelFontSize,
      lineHeight: labelLineHeight,
    },
    viewAllTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: labelFontSize,
      lineHeight: labelLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const commoditiesAndCurrenciesWidgetStyles = StyleSheet.create({
  container: {
    width: 360,
    justifyContent: 'space-between',
  } as ViewStyle,
  title: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  list: {
    gap: 12,
  } as ViewStyle,
  card: {
    padding: 12,
    maxWidth: '100%',
  } as ViewStyle,
  viewAllBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  } as ViewStyle,
  viewAllText: {
    fontWeight: '700',
  } as TextStyle,
  pressed: {
    opacity: 0.7,
  } as ViewStyle,
});
