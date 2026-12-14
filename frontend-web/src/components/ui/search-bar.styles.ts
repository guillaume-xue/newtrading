// src/components/ui/search-bar.styles.ts
import type { CSSProperties } from 'react';
import {
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour SearchBar
 * ========================================================================== */

export type SearchBarSize = 'sm' | 'md';

export interface ResolvedSearchBarThemeStyle {
  containerStyle: ViewStyle;
  searchIconStyle: CSSProperties;
  clearIconStyle: CSSProperties;
  inputTextColor: string;
  placeholderTextColor: string;
}

/**
 * Résout les styles de conteneur, d'icônes et de texte à partir de la taille,
 * de l'état de focus, du thème clair/sombre et des tokens du thème actif.
 */
export function resolveSearchBarThemeStyle(
  size: SearchBarSize,
  isFocused: boolean,
  isDark: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedSearchBarThemeStyle {
  const borderColor = isFocused
    ? colors['colors_input_select-border']
    : colors['colors_select_border'];

  const iconFilter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';

  return {
    containerStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor,
      borderRadius:
        primitives['spacing & layout_border radius_radius-full'] ?? 9999,
      borderWidth: primitives['border width_border-thin'] ?? 1,
    },
    searchIconStyle: {
      marginRight: size === 'md' ? 8 : 4,
      filter: iconFilter,
      opacity: 0.7,
    },
    clearIconStyle: {
      filter: iconFilter,
      opacity: 0.6,
    },
    inputTextColor: colors['colors_input_primary-text'],
    placeholderTextColor: colors['colors_input_secondary-text'],
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const webInputResetStyle: TextStyle = Platform.select({
  web: {
    outlineWidth: 0,
    outlineColor: 'transparent',
    boxShadow: 'none',
  } as TextStyle,
  default: {},
}) as TextStyle;

export const searchBarStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    overflow: 'hidden',
  } as ViewStyle,
  md: {
    height: 34,
    paddingHorizontal: 10,
  } as ViewStyle,
  sm: {
    height: 26,
    paddingHorizontal: 8,
  } as ViewStyle,
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    margin: 0,
    ...webInputResetStyle,
  } as TextStyle,
  input_md: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  } as TextStyle,
  input_sm: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  } as TextStyle,
  clearButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
});
