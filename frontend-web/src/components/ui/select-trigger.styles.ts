// src/components/SelectTrigger/select-trigger.styles.ts
import type React from 'react';
import {
  ImageStyle,
  Platform,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour SelectTrigger
 * ========================================================================== */

export type SelectVariant = 'boxed' | 'ghost' | 'compact';
export type SelectDirection = 'right' | 'down';

export interface ResolvedSelectTriggerThemeStyle {
  labelThemeStyle: TextStyle;
  chevronStyle: ImageStyle;
  dropdownMenuStyle: ViewStyle;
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
 * Résout les styles dynamiques du libellé, de la flèche et du menu déroulant
 * à partir de la variante, de l'orientation, du thème clair/sombre et des tokens.
 */
export function resolveSelectTriggerThemeStyle(
  variant: SelectVariant,
  direction: SelectDirection,
  isDark: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedSelectTriggerThemeStyle {
  const radiusMd =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const borderWidth = primitives['border width_border-thin'] ?? 1;

  const fontSize16 =
    primitives['typography_font size_font-size-16'] ?? 16;
  const lineHeight24 =
    primitives['typography_line height_line-height-24'] ?? 24;
  const fontSize14 =
    primitives['typography_font size_font-size-14'] ?? 14;
  const lineHeight20 =
    primitives['typography_line height_line-height-20'] ?? 20;

  const iconFilter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';
  const rotation = direction === 'down' ? '90deg' : '0deg';

  const labelThemeStyle: TextStyle = {
    color: colors['colors_select_text'],
    fontSize: variant === 'compact' ? fontSize14 : fontSize16,
    lineHeight: variant === 'compact' ? lineHeight20 : lineHeight24,
  };

  const chevronStyle: ImageStyle = {
    transform: `rotate(${rotation})`,
    filter: iconFilter,
    opacity: isDark ? 0.85 : 0.65,
  } as ImageStyle;

  const dropdownMenuStyle: ViewStyle = {
    backgroundColor: colors['colors_bg_secondary'],
    borderColor: colors['colors_divider_text'],
    borderRadius: radiusMd,
    borderWidth,
    ...(Platform.select({
      web: {
        boxShadow: isDark
          ? '0 8px 24px rgba(0, 0, 0, 0.5)'
          : '0 8px 24px rgba(0, 0, 0, 0.12)',
      } as ViewStyle,
      default: {
        elevation: 8,
      },
    }) as ViewStyle),
  };

  return {
    labelThemeStyle,
    chevronStyle,
    dropdownMenuStyle,
  };
}

/**
 * Calcule le style de surface du déclencheur selon la variante et les états
 * (`isOpen`, `pressed`).
 */
export function resolveTriggerSurfaceStyle(
  variant: SelectVariant,
  isOpen: boolean,
  pressed: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ViewStyle {
  const activeBorderColor = isOpen
    ? colors['colors_input_select-border']
    : colors['colors_select_border'];

  const radiusMd =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const radiusSm =
    primitives['spacing & layout_border radius_radius-sm'] ?? 4;
  const borderWidth = primitives['border width_border-thin'] ?? 1;
  const space3 =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const space4 =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;

  const pressedBg =
    variant === 'ghost'
      ? colors['colors_bg_primary']
      : colors['colors_button_ghost'];

  if (variant === 'boxed') {
    return {
      backgroundColor: pressed ? pressedBg : colors['colors_select_bg'],
      borderColor: activeBorderColor,
      borderRadius: radiusMd,
      borderWidth,
      paddingHorizontal: space4,
    };
  }

  if (variant === 'compact') {
    return {
      backgroundColor: pressed ? pressedBg : colors['colors_select_bg'],
      borderColor: activeBorderColor,
      borderRadius: radiusMd,
      borderWidth,
      paddingHorizontal: space3,
    };
  }

  return {
    borderRadius: radiusSm,
    backgroundColor:
      pressed || isOpen ? colors['colors_bg_primary'] : 'transparent',
  };
}

/**
 * Calcule le style complet d'une ligne d'option selon la sélection et l'appui.
 */
export function resolveOptionContainerStyle(
  isSelected: boolean,
  pressed: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ViewStyle {
  const space3 =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;

  return {
    paddingHorizontal: space3,
    backgroundColor: isSelected
      ? colors['colors_bg_primary']
      : pressed
        ? colors['colors_button_ghost']
        : 'transparent',
  };
}

/**
 * Calcule le style typographique d'une option selon son état sélectionné.
 */
export function resolveOptionTextStyle(
  isSelected: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): TextStyle {
  const fontSize14 =
    primitives['typography_font size_font-size-14'] ?? 14;
  const lineHeight20 =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    color: isSelected
      ? colors['colors_badge_primary-action-bg']
      : colors['colors_text_primary'],
    fontSize: fontSize14,
    lineHeight: lineHeight20,
    fontWeight: isSelected ? '700' : '400',
  };
}

/* ============================================================================
 * Styles hors StyleSheet.create & Feuille de styles statique
 * ========================================================================== */

/**
 * Overlay plein écran pour capturer les clics extérieurs :
 * `fixed` sur le web pour couvrir le viewport, `absolute` ailleurs.
 */
export const selectTriggerBackdropStyle: ViewStyle =
  Platform.OS === 'web'
    ? ({
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9998,
      } as unknown as ViewStyle)
    : {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9998,
      };

export const selectTriggerStyles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 1,
  } as ViewStyle,
  wrapperOpen: {
    zIndex: 9999,
  } as ViewStyle,
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  boxed: {
    height: 52,
    minWidth: 160,
  } as ViewStyle,
  compact: {
    height: 40,
    alignSelf: 'flex-start',
    gap: 8,
  } as ViewStyle,
  ghost: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
    gap: 8,
  } as ViewStyle,
  disabled: {
    opacity: 0.4,
  } as ViewStyle,
  options: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 10000,
    marginTop: 4,
    overflow: 'hidden',
  } as ViewStyle,
  option: {
    minHeight: 40,
    justifyContent: 'center',
  } as ViewStyle,
  optionLabel: {} as TextStyle,
  label: {
    fontWeight: '500',
  } as TextStyle,
  labelCompact: {
    fontWeight: '500',
  } as TextStyle,
});
