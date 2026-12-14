// components/ui/button.styles.ts
import { Platform, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types de style du bouton
 * ========================================================================== */

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'buy'
  | 'sell'
  | 'ghost'
  | 'inverse';

export type ButtonShape = 'rounded' | 'pill';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type RoundedSide = 'all' | 'left' | 'right' | 'none';

export interface ResolvedButtonVariantStyle {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  textColor: string;
  subtitleColor: string;
}

/* ============================================================================
 * Helpers purs de calcul de styles
 * ========================================================================== */

/**
 * Calcule le rayon de bordure selon la forme globale (`rounded` / `pill`)
 * et le côté ciblé (utile pour les groupes de boutons contigus).
 */
export function resolveButtonRadiusStyle(
  shape: ButtonShape,
  roundedSide: RoundedSide,
  primitives: PrimitivesTokens
): ViewStyle {
  const baseRadius =
    shape === 'pill'
      ? primitives['spacing & layout_border radius_radius-full']
      : primitives['spacing & layout_border radius_radius-md'];

  switch (roundedSide) {
    case 'left':
      return {
        borderTopLeftRadius: baseRadius,
        borderBottomLeftRadius: baseRadius,
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0,
      };
    case 'right':
      return {
        borderTopRightRadius: baseRadius,
        borderBottomRightRadius: baseRadius,
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
      };
    case 'none':
      return { borderRadius: 0 };
    case 'all':
    default:
      return { borderRadius: baseRadius };
  }
}

/**
 * Résout les couleurs de fond, de bordure et de texte selon la variante,
 * l'état désactivé et la présence d'une bordure.
 */
export function resolveButtonVariantStyle(
  variant: ButtonVariant,
  disabled: boolean,
  hasBorder: boolean,
  borderWidth: number,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedButtonVariantStyle {
  const effectiveBorderWidth = hasBorder ? borderWidth : 0;

  if (disabled) {
    return {
      backgroundColor: colors['colors_button_desable'],
      borderColor: hasBorder ? colors['colors_button_desable-border'] : 'transparent',
      borderWidth: effectiveBorderWidth,
      textColor: colors['colors_button_desable-text'],
      subtitleColor: colors['colors_button_desable-text'],
    };
  }

  switch (variant) {
    case 'primary':
      return {
        backgroundColor: colors['colors_button_primary'],
        borderColor: hasBorder ? colors['colors_button_primary-border'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: colors['colors_button_primary-text'],
        subtitleColor: colors['colors_button_primary-text'],
      };
    case 'secondary':
      return {
        backgroundColor: colors['colors_button_secondary'],
        borderColor: hasBorder ? colors['colors_button_secondary-border'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: colors['colors_button_secondary-text'],
        subtitleColor: colors['colors_button_secondary-text'],
      };
    case 'outline':
    case 'inverse':
      return {
        backgroundColor: colors['colors_button_outline'],
        borderColor: hasBorder ? colors['colors_button_outline-border'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: colors['colors_button_outline-text'],
        subtitleColor: colors['colors_button_outline-text'],
      };
    case 'buy':
      return {
        backgroundColor: colors['colors_button_buy'],
        borderColor: hasBorder ? colors['colors_button_buy'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: primitives['color_neutral_0'],
        subtitleColor: colors['colors_button_buy-text'],
      };
    case 'sell':
      return {
        backgroundColor: colors['colors_button_sell'],
        borderColor: hasBorder ? colors['colors_button_sell'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: primitives['color_neutral_0'],
        subtitleColor: colors['colors_button_sell-text'],
      };
    case 'ghost':
    default:
      return {
        backgroundColor: colors['colors_button_ghost'],
        borderColor: hasBorder ? colors['colors_button_ghost-border'] : 'transparent',
        borderWidth: effectiveBorderWidth,
        textColor: colors['colors_button_ghost-text'],
        subtitleColor: colors['colors_button_ghost-text'],
      };
  }
}

/**
 * Calcule le filtre CSS d'inversion pour les icônes SVG monochromes
 * selon le contraste attendu avec la couleur du texte.
 */
export function resolveIconFilter(
  textColor: string,
  neutralZeroColor: string
): string {
  const normalizedText = textColor.trim().toLowerCase();
  const normalizedNeutralZero = neutralZeroColor.trim().toLowerCase();

  const isLightText =
    normalizedText === '#ffffff' ||
    normalizedText === '#fff' ||
    normalizedText === normalizedNeutralZero;

  return isLightText ? 'brightness(0) invert(1)' : 'brightness(0)';
}

/* ============================================================================
 * Feuille de styles partagée
 * ========================================================================== */

const webPointerStyle: ViewStyle =
  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {};

export const buttonStyles = StyleSheet.create({
  webPointer: webPointerStyle,
  base: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonBase: {
    padding: 8,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  closeBase: {
    width: 28,
    height: 28,
    minWidth: 28,
    minHeight: 28,
    paddingVertical: 0,
    paddingHorizontal: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeCrossIcon: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  closeCrossLine: {
    position: 'absolute',
    width: 16,
    height: 1.5,
    borderRadius: 1,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  size_sm: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    minHeight: 32,
  },
  size_md: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 44,
  },
  size_lg: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    minHeight: 56,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  label_sm: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    textAlign: 'center',
  } as TextStyle,
  label_md: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  } as TextStyle,
  label_lg: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    textAlign: 'center',
  } as TextStyle,
  subtitle_sm: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
    textAlign: 'center',
  } as TextStyle,
  subtitle_md: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  } as TextStyle,
  subtitle_lg: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  } as TextStyle,
});
