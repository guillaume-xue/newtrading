// src/components/ui/percentage-badge.styles.ts
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers purs pour PercentageBadge
 * ========================================================================== */

export type BadgeDirection = 'up' | 'down';

export interface ResolvedPercentageBadgeStyle {
  containerStyle: ViewStyle;
  textColor: string;
}

/**
 * Détermine si la variation est haussière (`true`) ou baissière (`false`).
 * Priorise `direction` si fournie, puis la valeur numérique ou le signe de la chaîne.
 */
export function resolveBadgeIsUp(
  value: number | string,
  direction?: BadgeDirection
): boolean {
  if (direction !== undefined) {
    return direction === 'up';
  }

  if (typeof value === 'number') {
    return Number.isNaN(value) ? true : value >= 0;
  }

  return !String(value).trim().startsWith('-');
}

/**
 * Formate une valeur numérique en pourcentage signé (ex. `+2,45 %` ou `-1,20 %`).
 * Si `value` est déjà une chaîne, elle est retournée telle quelle.
 */
export function formatPercentageBadgeValue(
  value: number | string,
  isUp: boolean,
  decimals: number
): string {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return '-- %';
    }

    const safeDecimals = Math.max(0, Math.min(20, Math.floor(decimals)));
    const sign = isUp ? '+' : '-';
    const formattedNumber = Math.abs(value).toLocaleString('fr-FR', {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    });

    return `${sign}${formattedNumber} %`;
  }

  return String(value);
}

/**
 * Résout les couleurs et la bordure du badge selon le sens de variation
 * et les tokens du thème actif.
 */
export function resolvePercentageBadgeThemeStyle(
  isUp: boolean,
  bordered: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedPercentageBadgeStyle {
  const backgroundColor = isUp
    ? colors['colors_badge_up-bg']
    : colors['colors_badge_down-bg'];

  const textColor = isUp
    ? colors['colors_badge_up-text']
    : colors['colors_badge_down-text'];

  const borderColor = isUp
    ? colors['colors_badge_up-border']
    : colors['colors_badge_down-border'];

  return {
    containerStyle: {
      backgroundColor,
      borderColor: bordered ? borderColor : 'transparent',
      borderWidth: bordered
        ? (primitives['border width_border-thin'] ?? 1)
        : 0,
    },
    textColor,
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const percentageBadgeStyles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  } as ViewStyle,
  text: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
