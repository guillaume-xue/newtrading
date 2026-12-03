// src/components/auth/sign-up-modal.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { isAxiosError } from 'axios';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes & Helpers de validation / erreur pour SignUpModal
 * ========================================================================== */

export type SignUpStep = 'email' | 'pwd';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisterErrorResult {
  message: string;
  emailExists: boolean;
  shouldReturnToEmailStep: boolean;
}

export interface ResolvedSignUpModalThemeStyle {
  backArrowThemeStyle: TextStyle;
  togglePwdTextThemeStyle: TextStyle;
}

/** Vérifie la validité syntaxique de l'e-mail d'inscription. */
export function isValidSignUpEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

/** Vérifie que la confirmation du mot de passe est non vide et identique. */
export function isValidPasswordMatch(
  password: string,
  confirmPassword: string
): boolean {
  return password.length > 0 && password === confirmPassword;
}

/** Interprète une erreur levée lors de `POST /auth/register`. */
export function resolveRegisterErrorState(error: unknown): RegisterErrorResult {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  const data = isAxiosError(error) ? error.response?.data : undefined;

  if (status === 409) {
    return {
      message: 'Cet e-mail est déjà associé à un compte.',
      emailExists: true,
      shouldReturnToEmailStep: true,
    };
  }

  if (status === 400) {
    const backendMsg =
      data?.detail ||
      data?.message ||
      data?.errors?.[0]?.defaultMessage ||
      'Le mot de passe ne respecte pas les critères de sécurité.';
    return {
      message: backendMsg,
      emailExists: false,
      shouldReturnToEmailStep: false,
    };
  }

  return {
    message:
      'Une erreur réseau est survenue. Veuillez vérifier la connexion au serveur.',
    emailExists: false,
    shouldReturnToEmailStep: false,
  };
}

/** Résout les styles textuels liés au thème actif. */
export function resolveSignUpModalThemeStyle(
  colors: ThemeColors
): ResolvedSignUpModalThemeStyle {
  return {
    backArrowThemeStyle: {
      color: colors['colors_text_primary'],
    },
    togglePwdTextThemeStyle: {
      color: colors['colors_text_secondary'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const signUpModalStyles = StyleSheet.create({
  backButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  backArrow: {
    fontSize: 20,
    fontWeight: 'bold',
  } as TextStyle,
  fieldsGap: {
    width: '100%',
    gap: 10,
  } as ViewStyle,
  togglePwdText: {
    fontSize: 12,
    fontWeight: '500',
  } as TextStyle,
  continueButton: {
    width: '100%',
    maxWidth: 400,
    height: 48,
  } as ViewStyle,
});
