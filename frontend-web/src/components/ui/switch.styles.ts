// src/components/ui/switch.styles.ts
import type React from 'react';
import {
  Animated,
  ImageStyle,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour Switch
 * ========================================================================== */

export type SwitchSide = 'left' | 'right';

export interface ResolvedSwitchThemeStyle {
  trackThemeStyle: ViewStyle;
  thumbThemeStyle: ViewStyle;
  iconThemeStyle: ImageStyle;
}

/**
 * Convertit un style React Native `ImageStyle` en `React.CSSProperties`
 * compatible avec `<Image />` de `next/image`.
 */
export function toNextImageStyle(
  style?: StyleProp<ImageStyle>
): React.CSSProperties | undefined {
  if (!style) return undefined;

  const flattened = Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean))
    : style;

  const { backgroundColor, ...rest } = flattened as Record<string, unknown>;

  return {
    ...(rest as React.CSSProperties),
    ...(typeof backgroundColor === 'string' ? { backgroundColor } : {}),
  };
}

/**
 * Crée l'interpolation de translation horizontale du curseur selon la position
 * (`0` = gauche, `1` = droite).
 */
export function createSwitchTranslateX(
  animatedValue: Animated.Value
): Animated.AnimatedInterpolation<number> {
  return animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 36],
  });
}

/**
 * Résout les couleurs de la piste, du curseur coulissant et des icônes
 * à partir des tokens du thème actif et du mode clair/sombre.
 */
export function resolveSwitchThemeStyle(
  colors: ThemeColors,
  isDark: boolean
): ResolvedSwitchThemeStyle {
  const iconFilter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';

  return {
    trackThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_select_border'],
    },
    thumbThemeStyle: {
      backgroundColor: colors['colors_bg_primary'],
      borderColor: colors['colors_select_border'],
    },
    iconThemeStyle: {
      filter: iconFilter,
      opacity: isDark ? 0.9 : 0.75,
    } as ImageStyle,
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const switchStyles = StyleSheet.create({
  track: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    width: 76,
    height: 36,
    padding: 2,
    borderRadius: 9999,
    borderWidth: 1,
  } as ViewStyle,
  thumb: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 34,
    height: 30,
    borderRadius: 9999,
    borderWidth: 1,
    zIndex: 1,
  } as ViewStyle,
  segment: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  } as ViewStyle,
  icon: {
    width: 20,
    height: 20,
  } as ImageStyle,
  disabled: {
    opacity: 0.4,
  } as ViewStyle,
});
