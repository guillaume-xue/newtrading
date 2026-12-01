// src/components/ui/checkbox.styles.ts
import { Platform, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';
import { CSSProperties } from 'react';

/* ============================================================================
 * Types & Helpers de style pour Checkbox
 * ========================================================================== */

export interface ResolvedCheckboxThemeStyle {
  boxStyle: ViewStyle;
  iconStyle: CSSProperties;
  labelStyle: TextStyle;
}

/**
 * Résout les styles dynamiques de la case, de l'icône et du libellé
 * à partir des tokens du thème actif et de l'état `checked`.
 */
export function resolveCheckboxThemeStyle(
  checked: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedCheckboxThemeStyle {
  const activeColor = colors['colors_badge_primary-action-bg'];
  const borderRadius =
    primitives['spacing & layout_border radius_radius-sm'] ?? 6;
  const labelGap =
    primitives['spacing & layout_padding & margin_space-3'] ?? 10;
  const fontSize = primitives['typography_font size_font-size-14'] ?? 14;
  const lineHeight = primitives['typography_line height_line-height-20'] ?? 20;

  return {
    boxStyle: {
      borderColor: checked ? activeColor : colors['colors_select_border'],
      backgroundColor: checked ? activeColor : colors['colors_bg_secondary'],
      borderRadius,
    },
    iconStyle: {
      opacity: checked ? 1 : 0,
      // Icône rendue en blanc une fois cochée
      filter: 'brightness(0) invert(1)',
    } as ViewStyle,
    labelStyle: {
      color: colors['colors_checklist_text'],
      marginLeft: labelGap,
      fontSize,
      lineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const webPointerStyle: ViewStyle =
  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {};

export const checkboxStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    ...webPointerStyle,
  },
  box: {
    width: 22,
    height: 22,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
});
