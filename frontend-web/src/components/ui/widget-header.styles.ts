// components/ui/widget-header.styles.ts
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour WidgetHeader
 * ========================================================================== */

export interface ResolvedWidgetHeaderThemeStyle {
  containerThemeStyle: ViewStyle;
  titleThemeStyle: TextStyle;
  menuButtonThemeStyle: ViewStyle;
  dotThemeStyle: ViewStyle;
}

/**
 * Résout les styles dynamiques de l'en-tête de widget à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolveWidgetHeaderThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedWidgetHeaderThemeStyle {
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const menuPadding =
    primitives['spacing & layout_padding & margin_space-1'] ?? 4;
  const fontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const lineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    containerThemeStyle: {
      paddingHorizontal,
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize,
      lineHeight,
    },
    menuButtonThemeStyle: {
      padding: menuPadding,
    },
    dotThemeStyle: {
      backgroundColor: colors['colors_text_secondary'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const widgetHeaderStyles = StyleSheet.create({
  container: {
    height: 48,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  title: {
    fontWeight: '800',
    letterSpacing: -0.2,
    textTransform: 'uppercase',
  } as TextStyle,
  menuButton: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  pressed: {
    opacity: 0.6,
  } as ViewStyle,
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  } as ViewStyle,
});
