// src/components/ui/input-field.styles.ts
import {
  Animated,
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour InputField
 * ========================================================================== */

export interface ResolvedInputFieldThemeStyle {
  containerStyle: ViewStyle;
  labelColor: string;
  inputTextColor: string;
  placeholderTextColor: string;
  suffixTextColor: string;
  errorTextColor: string;
}

export interface FloatingLabelAnimation {
  top: Animated.AnimatedInterpolation<number>;
  fontSize: Animated.AnimatedInterpolation<number>;
}

/**
 * Résout les styles de conteneur et les couleurs d'état (`erreur`, `focus`, `défaut`)
 * à partir des tokens du thème actif.
 */
export function resolveInputFieldThemeStyle(
  hasError: boolean,
  isFocused: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedInputFieldThemeStyle {
  const borderColor = hasError
    ? colors['colors_input_warning-border']
    : isFocused
      ? colors['colors_input_select-border']
      : colors['colors_input_primary-border'];

  const labelColor = hasError
    ? colors['colors_input_warning-text']
    : isFocused
      ? colors['colors_input_select-text']
      : colors['colors_input_secondary-text'];

  return {
    containerStyle: {
      backgroundColor: colors['colors_input_primary-bg'],
      borderColor,
      borderRadius: primitives['spacing & layout_border radius_radius-md'] ?? 8,
      borderWidth: primitives['border width_border-thin'] ?? 1,
      paddingHorizontal:
        primitives['spacing & layout_padding & margin_space-3'] ?? 12,
    },
    labelColor,
    inputTextColor: colors['colors_input_primary-text'],
    placeholderTextColor: colors['colors_input_secondary-text'],
    suffixTextColor: colors['colors_input_secondary-text'],
    errorTextColor: colors['colors_input_warning-text'],
  };
}

/**
 * Crée les interpolations d'animation du label flottant (`position verticale`
 * et `taille de police`) à partir d'une valeur animée entre `0` et `1`.
 */
export function createFloatingLabelAnimation(
  animatedValue: Animated.Value
): FloatingLabelAnimation {
  return {
    top: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [17, 6],
    }),
    fontSize: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [15, 11],
    }),
  };
}

/* ============================================================================
 * Feuille de styles
 * ========================================================================== */

const webInputResetStyle: TextStyle = Platform.select({
  web: {
    outlineWidth: 0,
    outlineColor: 'transparent',
    boxShadow: 'none',
  } as TextStyle,
  default: {},
}) as TextStyle;

export const inputFieldStyles = StyleSheet.create({
  outerContainer: {
    width: '100%',
    marginBottom: 8,
  } as ViewStyle,
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  } as ViewStyle,
  inputWrapper: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
  } as ViewStyle,
  floatingLabel: {
    position: 'absolute',
    left: 0,
    pointerEvents: 'none',
    fontWeight: '500',
    zIndex: 1,
  } as TextStyle,
  input: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    padding: 0,
    margin: 0,
  } as TextStyle,
  webInputReset: webInputResetStyle,
  inputShifted: {
    marginTop: 16,
  } as ViewStyle,
  suffixContainer: {
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'flex-end',
  } as ViewStyle,
  suffixText: {
    fontSize: 14,
    fontWeight: '500',
  } as TextStyle,
  errorMessage: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    marginLeft: 4,
    fontWeight: '500',
  } as TextStyle,
});
