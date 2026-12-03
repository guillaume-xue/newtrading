// src/screens/screener-screen.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour ScreenerScreen
 * ========================================================================== */

export interface ResolvedScreenerScreenTheme {
  screenThemeStyle: ViewStyle;
  headerBlockThemeStyle: ViewStyle;
  pageTitleThemeStyle: TextStyle;
  contentBlockThemeStyle: ViewStyle;
}

/**
 * Résout les styles dynamiques de `ScreenerScreen` à partir des tokens
 * `colors` et `primitives`.
 */
export function resolveScreenerScreenTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedScreenerScreenTheme {
  const textPrimary = colors['colors_text_primary'];
  const bgPrimary = colors['colors_bg_primary'];
  const bgCard = colors['colors_bg_secondary'];
  const borderCard = colors['colors_divider_text'];

  const cardPadding =
    primitives['spacing & layout_padding & margin_space-16'] ?? 64;
  const cardRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const titleFontSize =
    primitives['typography_font size_font-size-64'] ?? 64;
  const titleLineHeight =
    primitives['typography_line height_line-height-64'] ?? 64;

  const surfaceCardStyle: ViewStyle = {
    backgroundColor: bgCard,
    borderColor: borderCard,
    padding: cardPadding,
    borderRadius: cardRadius,
  };

  return {
    screenThemeStyle: {
      backgroundColor: bgPrimary,
    },
    headerBlockThemeStyle: surfaceCardStyle,
    pageTitleThemeStyle: {
      color: textPrimary,
      fontSize: titleFontSize,
      lineHeight: titleLineHeight,
    },
    contentBlockThemeStyle: surfaceCardStyle,
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const screenerScreenStyles = StyleSheet.create({
  screen: {
    width: '100%',
    minHeight: '100vh' as unknown as ViewStyle['minHeight'],
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  } as ViewStyle,
  content: {
    width: '100%',
    paddingVertical: 4,
    flex: 1,
    gap: 4,
  } as ViewStyle,
  headerBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  pageTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
  } as TextStyle,
  contentBlock: {
    flexDirection: 'column',
    flex: 1,
    gap: 32,
  } as ViewStyle,
});
