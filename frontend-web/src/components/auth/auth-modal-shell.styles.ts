// src/components/auth/auth-modal-shell.styles.ts
import {
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour AuthModalShell
 * ========================================================================== */

export interface ResolvedAuthModalShellThemeStyle {
  modalCardThemeStyle: ViewStyle;
  titleThemeStyle: TextStyle;
  subtitleThemeStyle: TextStyle;
  errorBannerThemeStyle: ViewStyle;
  errorTextThemeStyle: TextStyle;
  errorActionTextThemeStyle: TextStyle;
}

const modalCardElevationStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0px 12px 24px rgba(0, 0, 0, 0.25)',
  } as ViewStyle,
  default: {
    elevation: 8,
  },
}) as ViewStyle;

/**
 * Résout les styles dynamiques de la modale d'authentification et de sa
 * bannière d'erreur à partir des tokens `colors` et `primitives`.
 */
export function resolveAuthModalShellThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedAuthModalShellThemeStyle {
  const cardRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const titleFontSize =
    primitives['typography_font size_font-size-24'] ?? 24;
  const subtitleFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;

  return {
    modalCardThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_divider_text'],
      borderRadius: cardRadius,
      ...modalCardElevationStyle,
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: titleFontSize,
    },
    subtitleThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: subtitleFontSize,
    },
    errorBannerThemeStyle: {
      backgroundColor: colors['colors_badge_down-bg'],
      borderColor: colors['colors_badge_down-border'],
    },
    errorTextThemeStyle: {
      color: colors['colors_badge_down-text'],
    },
    errorActionTextThemeStyle: {
      color: colors['colors_badge_primary-action-bg'],
    },
  };
}

/* ============================================================================
 * Overlay fixe Web & Feuille de styles statique
 * ========================================================================== */

/**
 * Overlay plein écran sur le web pour éviter les limites de `Modal` natif
 * sous Next.js / React Native Web.
 */
export const webFixedOverlayStyle: ViewStyle =
  Platform.OS === 'web'
    ? ({
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      } as unknown as ViewStyle)
    : {};

export const authModalShellStyles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  } as ViewStyle,
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  } as ViewStyle,
  overlayDismiss: {
    ...StyleSheet.absoluteFill,
  } as ViewStyle,
  keyboardContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    zIndex: 1,
  } as ViewStyle,
  modalCard: {
    width: 520,
    minHeight: 460,
    maxWidth: '100%',
    paddingHorizontal: 40,
    paddingVertical: 32,
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  } as ViewStyle,
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  } as ViewStyle,
  headerSlotPlaceholder: {
    width: 28,
    height: 28,
  } as ViewStyle,
  body: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginVertical: 16,
  } as ViewStyle,
  contentColumn: {
    width: '100%',
    maxWidth: 400,
  } as ViewStyle,
  title: {
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  } as TextStyle,
  subtitle: {
    textAlign: 'center',
    marginBottom: 16,
  } as TextStyle,
  errorBanner: {
    padding: 10,
    borderRadius: 6,
    marginBottom: 16,
    borderWidth: 1,
  } as ViewStyle,
  errorText: {
    fontSize: 12,
    textAlign: 'center',
  } as TextStyle,
  errorActionText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
    textDecorationLine: 'underline',
  } as TextStyle,
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  } as ViewStyle,
});
