// src/components/features/market/components/create-alert-modal.styles.ts
import {
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes & Helpers pour CreateAlertModal
 * ========================================================================== */

export type AlertTriggerCondition = 'ABOVE' | 'BELOW';
export type AlertNotificationChannel = 'EMAIL' | 'PUSH' | 'BOTH';

export const ALERT_CHANNEL_LABELS: Record<AlertNotificationChannel, string> = {
  EMAIL: 'E-mail',
  PUSH: 'Notification Push',
  BOTH: 'E-mail et Push',
};

const ALERT_CHANNEL_CYCLE: readonly AlertNotificationChannel[] = [
  'EMAIL',
  'PUSH',
  'BOTH',
];

export interface ResolvedCreateAlertModalThemeStyle {
  modalContainerThemeStyle: ViewStyle;
  titleThemeStyle: TextStyle;
  errorBannerThemeStyle: ViewStyle;
  errorTextThemeStyle: TextStyle;
  sectionLabelThemeStyle: TextStyle;
  conditionRowThemeStyle: ViewStyle;
  selectTriggerThemeStyle: ViewStyle;
  actionsRowThemeStyle: ViewStyle;
}

/** Retourne le canal suivant dans le cycle `EMAIL -> PUSH -> BOTH -> EMAIL`. */
export function getNextNotificationChannel(
  current: AlertNotificationChannel
): AlertNotificationChannel {
  const index = ALERT_CHANNEL_CYCLE.indexOf(current);
  if (index === -1) return 'EMAIL';
  return ALERT_CHANNEL_CYCLE[(index + 1) % ALERT_CHANNEL_CYCLE.length];
}

/** Parse et valide un prix cible numérique strictement positif. */
export function parseTargetPrice(rawValue: string): number | null {
  const normalized = rawValue.replace(',', '.').trim();
  if (!normalized) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

/** Formate un prix courant optionnel en chaîne initiale pour le champ de saisie. */
export function formatInitialTargetPrice(currentPrice?: number): string {
  return currentPrice !== undefined && Number.isFinite(currentPrice)
    ? String(currentPrice)
    : '';
}

/**
 * Résout les styles dynamiques de `CreateAlertModal` à partir des tokens
 * `colors` et `primitives`.
 */
export function resolveCreateAlertModalThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedCreateAlertModalThemeStyle {
  const modalRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 12;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const modalPadding =
    primitives['spacing & layout_padding & margin_space-6'] ?? 24;
  const space4 =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const space3 =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const space2 =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;

  const titleFontSize =
    primitives['typography_font size_font-size-16'] ?? 18;
  const titleLineHeight =
    primitives['typography_line height_line-height-24'] ?? 24;
  const smallFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;
  const smallLineHeight =
    primitives['typography_line height_line-height-16'] ?? 16;

  return {
    modalContainerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_divider_text'],
      borderRadius: modalRadius,
      borderWidth: thinBorderWidth,
      padding: modalPadding,
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: titleFontSize,
      lineHeight: titleLineHeight,
      marginBottom: space4,
    },
    errorBannerThemeStyle: {
      backgroundColor: colors['colors_badge_down-bg'],
      borderColor: colors['colors_badge_down-border'],
      borderRadius:
        primitives['spacing & layout_border radius_radius-md'] ?? 8,
      borderWidth: thinBorderWidth,
      padding: space3,
      marginBottom: space4,
    },
    errorTextThemeStyle: {
      color: colors['colors_badge_down-text'],
      fontSize: smallFontSize,
      lineHeight: smallLineHeight,
    },
    sectionLabelThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: smallFontSize,
      lineHeight: smallLineHeight,
      marginBottom: primitives['spacing & layout_padding & margin_space-2'] ?? 6,
    },
    conditionRowThemeStyle: {
      gap: space2,
      marginBottom: space4,
    },
    selectTriggerThemeStyle: {
      marginBottom: modalPadding,
    },
    actionsRowThemeStyle: {
      gap: space3,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const modalElevationStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  } as ViewStyle,
  default: {
    elevation: 8,
  },
}) as ViewStyle;

export const createAlertModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  } as ViewStyle,
  backdrop: {
    ...StyleSheet.absoluteFill,
  } as ViewStyle,
  modalContainer: {
    width: '100%',
    maxWidth: 420,
    zIndex: 10,
    ...modalElevationStyle,
  } as ViewStyle,
  title: {
    fontWeight: '700',
  } as TextStyle,
  sectionLabel: {
    fontWeight: '500',
  } as TextStyle,
  conditionRow: {
    flexDirection: 'row',
  } as ViewStyle,
  conditionButton: {
    flex: 1,
  } as ViewStyle,
  selectTrigger: {
    width: '100%',
  } as ViewStyle,
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  } as ViewStyle,
  actionButton: {
    minWidth: 100,
  } as ViewStyle,
  errorBanner: {} as ViewStyle,
  errorText: {
    fontWeight: '500',
  } as TextStyle,
});
