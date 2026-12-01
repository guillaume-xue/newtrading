// src/components/auth/login-modal.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Constantes & Helpers de validation / style pour LoginModal
 * ========================================================================== */

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LOGIN_MODAL_CARD_STYLE: ViewStyle = {
  width: 480,
  minHeight: 400,
};

export interface ResolvedLoginModalThemeStyle {
  secondaryTextStyle: TextStyle;
  linkTextThemeStyle: TextStyle;
}

/** Vérifie que l'e-mail est au format attendu et que le mot de passe est renseigné. */
export function isValidLoginCredentials(email: string, password: string): boolean {
  return EMAIL_REGEX.test(email.trim()) && password.length >= 1;
}

/** Résout les styles textuels de lien selon les tokens `colors` et `primitives`. */
export function resolveLoginModalThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedLoginModalThemeStyle {
  const helperFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;

  return {
    secondaryTextStyle: {
      color: colors['colors_text_secondary'],
      fontSize: helperFontSize,
    },
    linkTextThemeStyle: {
      color: colors['colors_badge_primary-action-bg'],
      fontSize: helperFontSize,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const loginModalStyles = StyleSheet.create({
  fieldsGap: {
    width: '100%',
    gap: 12,
  } as ViewStyle,
  footerLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 6,
  } as ViewStyle,
  linkText: {
    fontWeight: '600',
  } as TextStyle,
  submitButton: {
    width: '100%',
    maxWidth: 380,
    height: 48,
  } as ViewStyle,
});
