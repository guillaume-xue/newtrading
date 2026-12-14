// components/features/market/components/market-ticker-info.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour MarketTickerInfo
 * ========================================================================== */

export type TickerInfoEmphasis = 'title' | 'subtitle';
export type TickerInfoSize = 'sm' | 'md';

export interface ResolvedMarketTickerInfoTheme {
  containerSmThemeStyle: ViewStyle;
  titleTextSmThemeStyle: TextStyle;
  iconBoxThemeStyle: ViewStyle;
  titleTextThemeStyle: TextStyle;
  subtitleTextThemeStyle: TextStyle;
  iconCssStyle: React.CSSProperties;
  defaultLargeIconSize: number;
}

/** Convertit un filtre CSS en `React.CSSProperties` pour `next/image`. */
export function toTickerIconCssStyle(isDark: boolean): React.CSSProperties {
  const filter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';
  return { filter } as React.CSSProperties;
}

/**
 * Résout les styles dynamiques et hiérarchies d'emphase de `MarketTickerInfo`
 * à partir des tokens `colors` et `primitives`.
 */
export function resolveMarketTickerInfoTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
  size: TickerInfoSize;
  emphasis: TickerInfoEmphasis;
}): ResolvedMarketTickerInfoTheme {
  const { colors, primitives, isDark, size, emphasis } = params;

  const isTitlePrimary = emphasis === 'title';

  const titleColor =
    isTitlePrimary || size === 'sm'
      ? colors['colors_text_primary']
      : colors['colors_text_secondary'];

  const subtitleColor = isTitlePrimary
    ? colors['colors_text_secondary']
    : colors['colors_text_primary'];

  const space2 =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const iconBoxRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 10;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const textFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const textLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;
  const defaultLargeIconSize =
    primitives['typography_line height_line-height-32'] ?? 32;

  return {
    containerSmThemeStyle: {
      gap: space2,
    },
    titleTextSmThemeStyle: {
      color: titleColor,
      fontSize: textFontSize,
      lineHeight: textLineHeight,
    },
    iconBoxThemeStyle: {
      borderColor: colors['colors_button_outline-border'],
      backgroundColor: colors['colors_bg_secondary'],
      borderRadius: iconBoxRadius,
      borderWidth: thinBorderWidth,
      marginRight: space2,
    },
    titleTextThemeStyle: {
      color: titleColor,
      fontSize: textFontSize,
      lineHeight: textLineHeight,
    },
    subtitleTextThemeStyle: {
      color: subtitleColor,
      fontSize: textFontSize,
      lineHeight: textLineHeight,
    },
    iconCssStyle: toTickerIconCssStyle(isDark),
    defaultLargeIconSize,
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketTickerInfoStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  } as ViewStyle,
  iconBox: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  textContainer: {
    justifyContent: 'center',
  } as ViewStyle,
  titleText: {
    textTransform: 'uppercase',
  } as TextStyle,
  subtitleText: {} as TextStyle,
  fontEmphasis: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  fontMuted: {
    fontWeight: '700',
    letterSpacing: -0.2,
  } as TextStyle,
  containerSm: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  } as ViewStyle,
  iconWrapperSm: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  titleTextSm: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
});
