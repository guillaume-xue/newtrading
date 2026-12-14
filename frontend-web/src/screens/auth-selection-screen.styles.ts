// src/screens/auth-selection-screen.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour AuthSelectionScreen
 * ========================================================================== */

export type AuthModalType = 'login' | 'signup' | null;

export interface ResolvedAuthSelectionTheme {
  containerThemeStyle: ViewStyle;
  backButtonTextThemeStyle: TextStyle;
  titleThemeStyle: TextStyle;
  legalNoticeThemeStyle: TextStyle;
  legalBoldThemeStyle: TextStyle;
  logoImageCssStyle: React.CSSProperties;
  loginTextThemeStyle: TextStyle;
  loginLinkThemeStyle: TextStyle;
}

/**
 * Résout les styles dynamiques de `AuthSelectionScreen` selon le thème actif.
 */
export function resolveAuthSelectionTheme(params: {
  colors: ThemeColors;
  isDark: boolean;
}): ResolvedAuthSelectionTheme {
  const { colors, isDark } = params;
  const logoFilter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
    },
    backButtonTextThemeStyle: {
      color: colors['colors_text_secondary'],
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
    },
    legalNoticeThemeStyle: {
      color: colors['colors_text_secondary'],
    },
    legalBoldThemeStyle: {
      color: colors['colors_text_primary'],
    },
    logoImageCssStyle: {
      width: 369,
      height: 369,
      objectFit: 'contain',
      filter: logoFilter,
    },
    loginTextThemeStyle: {
      color: colors['colors_text_secondary'],
    },
    loginLinkThemeStyle: {
      color: colors['colors_badge_primary-action-bg'],
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const authSelectionScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: '100vh' as unknown as ViewStyle['minHeight'],
    width: '100%',
    position: 'relative',
  } as ViewStyle,
  backButton: {
    position: 'absolute',
    top: 24,
    left: 32,
    zIndex: 10,
    padding: 8,
  } as ViewStyle,
  backButtonText: {
    fontWeight: '600',
  } as TextStyle,
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
  } as ViewStyle,
  sectionLogin: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    width: '100%',
    maxWidth: 1184,
  } as ViewStyle,
  frame2: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    width: 967,
    maxWidth: '100%',
    minHeight: 369,
  } as ViewStyle,
  formSection: {
    width: 598,
    maxWidth: '100%',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 16,
  } as ViewStyle,
  titleFrame: {
    width: 598,
    maxWidth: '100%',
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
  } as ViewStyle,
  title: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
    textAlign: 'center',
  } as TextStyle,
  actionsContainer: {
    width: 384,
    maxWidth: '100%',
    alignItems: 'center',
    gap: 16,
  } as ViewStyle,
  buttonItem: {
    width: 384,
    height: 48,
  } as ViewStyle,
  divider: {
    width: 384,
    marginVertical: 0,
  } as ViewStyle,
  conditionContainer: {
    width: 384,
    paddingHorizontal: 16,
    paddingTop: 12,
    alignItems: 'center',
  } as ViewStyle,
  legalNotice: {
    fontSize: 10,
    lineHeight: 14,
    textAlign: 'center',
  } as TextStyle,
  legalBold: {
    fontWeight: '600',
  } as TextStyle,
  logoFrame: {
    width: 369,
    height: 369,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  textLogin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 52,
  } as ViewStyle,
  loginText: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '400',
  } as TextStyle,
  loginLink: {
    fontSize: 16,
    lineHeight: 19,
    fontWeight: '600',
  } as TextStyle,
});
