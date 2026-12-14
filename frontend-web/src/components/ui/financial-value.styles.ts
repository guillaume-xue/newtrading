// src/components/ui/financial-value.styles.ts
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers purs pour FinancialValue
 * ========================================================================== */

export type FinancialDirection = 'up' | 'down';
export type FinancialValueSize = 'sm' | 'md' | 'lg';
export type FinancialValueType = 'amount' | 'percent';

export interface FormatFinancialValueOptions {
  value: number | string;
  type: FinancialValueType;
  isUp: boolean;
  currency: string;
  decimals: number;
}

/**
 * Détermine si la variation/valeur est positive (`true`) ou négative (`false`).
 * Priorise `direction` si fournie, puis la valeur numérique ou le signe de la chaîne.
 */
export function resolveFinancialIsUp(
  value: number | string,
  direction?: FinancialDirection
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
 * Formate une valeur financière (montant ou pourcentage) avec signe et décimales.
 * Si `value` est déjà une chaîne non numérique, elle est retournée telle quelle.
 */
export function formatFinancialValue({
  value,
  type,
  isUp,
  currency,
  decimals,
}: FormatFinancialValueOptions): string {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return '--';
    }

    const safeDecimals = Math.max(0, Math.min(20, Math.floor(decimals)));
    const sign = isUp ? '+' : '-';
    const formattedNumber = Math.abs(value).toLocaleString('fr-FR', {
      minimumFractionDigits: safeDecimals,
      maximumFractionDigits: safeDecimals,
    });

    if (type === 'percent') {
      return `${sign}${formattedNumber} %`;
    }

    return `${sign}${formattedNumber} ${currency}`;
  }

  return String(value);
}

/**
 * Retourne la dimension (largeur/hauteur) de l'icône flèche selon la taille.
 */
export function resolveArrowSize(size: FinancialValueSize): number {
  switch (size) {
    case 'sm':
      return 14;
    case 'lg':
      return 20;
    case 'md':
    default:
      return 16;
  }
}

/**
 * Résout la couleur de variation (`up` / `down`) depuis les tokens du thème.
 */
export function resolveFinancialColor(
  isUp: boolean,
  colors: ThemeColors
): string {
  return isUp ? colors['colors_badge_up'] : colors['colors_badge_down'];
}

/* ============================================================================
 * Feuille de styles
 * ========================================================================== */

export const financialValueStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  } as ViewStyle,
  arrowWrapper: {
    marginRight: 2,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  text: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  text_sm: {
    fontSize: 12,
    lineHeight: 16,
  } as TextStyle,
  text_md: {
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
  text_lg: {
    fontSize: 16,
    lineHeight: 24,
  } as TextStyle,
});
