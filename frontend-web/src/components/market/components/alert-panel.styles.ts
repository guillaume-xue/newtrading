// src/components/market/components/alert-panel.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { AlertResponse } from '@/lib/api/alertApi';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style / données pour AlertPanel
 * ========================================================================== */

export interface ResolvedAlertPanelThemeStyle {
  containerThemeStyle: ViewStyle;
  headerThemeStyle: ViewStyle;
  titleThemeStyle: TextStyle;
  addButtonTextThemeStyle: TextStyle;
  feedbackColor: string;
  emptyTextThemeStyle: TextStyle;
}

export interface ResolvedAlertRowStyle {
  rowThemeStyle: ViewStyle;
  assetCodeThemeStyle: TextStyle;
  conditionThemeStyle: TextStyle;
  targetPriceThemeStyle: TextStyle;
  conditionLabel: string;
  formattedPrice: string;
}

/** Filtre les alertes correspondant au symbole d'actif courant (insensible à la casse). */
export function filterAlertsForAsset(
  alerts: readonly AlertResponse[],
  assetCode: string
): AlertResponse[] {
  const normalizedTarget = String(assetCode ?? '')
    .trim()
    .toUpperCase();
  if (!normalizedTarget) return [];
  return alerts.filter(
    (alert) => String(alert.assetCode ?? '').trim().toUpperCase() === normalizedTarget
  );
}

/** Formate le prix cible d'une alerte au format monétaire français (`123,45 $`). */
export function formatAlertTargetPrice(targetPrice: number): string {
  const safeValue = Number.isFinite(targetPrice) ? targetPrice : 0;
  return `${safeValue.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/** Résout les styles dynamiques du panneau d'alertes selon le thème. */
export function resolveAlertPanelThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedAlertPanelThemeStyle {
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderLeftColor: colors['colors_divider_text'],
      borderLeftWidth: thinBorderWidth,
    },
    headerThemeStyle: {
      borderBottomColor: colors['colors_divider_text'],
      borderBottomWidth: thinBorderWidth,
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
    },
    addButtonTextThemeStyle: {
      color: colors['colors_badge_primary-action-bg'],
    },
    feedbackColor: colors['colors_badge_primary-action-bg'],
    emptyTextThemeStyle: {
      color: colors['colors_text_secondary'],
    },
  };
}

/** Résout les styles et libellés d'une ligne d'alerte (`ABOVE` / `BELOW`). */
export function resolveAlertRowStyle(
  alert: AlertResponse,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedAlertRowStyle {
  const isAbove = alert.triggerCondition === 'ABOVE';
  const conditionColor = isAbove
    ? colors['colors_badge_up-text']
    : colors['colors_badge_down-text'];
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const rowRadius =
    primitives['spacing & layout_border radius_radius-sm'] ?? 4;

  return {
    rowThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_divider_text'],
      borderWidth: thinBorderWidth,
      borderRadius: rowRadius,
    },
    assetCodeThemeStyle: {
      color: colors['colors_text_primary'],
    },
    conditionThemeStyle: {
      color: colors['colors_text_secondary'],
    },
    targetPriceThemeStyle: {
      color: conditionColor,
    },
    conditionLabel: isAbove ? '≥ Au-dessus de' : '≤ En-dessous de',
    formattedPrice: formatAlertTargetPrice(alert.targetPrice),
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const alertPanelStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
  } as ViewStyle,
  header: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  title: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  addButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  } as ViewStyle,
  addButtonText: {
    fontSize: 12,
    fontWeight: '700',
  } as TextStyle,
  feedback: {
    marginTop: 24,
  } as ViewStyle,
  emptyText: {
    padding: 16,
    fontSize: 12,
  } as TextStyle,
  list: {
    padding: 12,
    gap: 8,
  } as ViewStyle,
  alertRow: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  assetCode: {
    fontSize: 12,
    fontWeight: '800',
  } as TextStyle,
  condition: {
    marginTop: 4,
    fontSize: 11,
  } as TextStyle,
  targetPrice: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
