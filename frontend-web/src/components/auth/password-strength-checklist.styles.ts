// src/components/auth/password-strength-checklist.styles.ts
import {
  DimensionValue,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de robustesse / style pour PasswordStrengthChecklist
 * ========================================================================== */

export type PasswordStrengthTier = 'weak' | 'medium' | 'strong';

export interface PasswordStrengthMeta {
  tier: PasswordStrengthTier;
  label: string;
  color: string;
  fillPercent: number;
}

export interface ResolvedPasswordRuleStyle {
  iconStyle: TextStyle;
  textStyle: TextStyle;
}

const WEAK_RULES_THRESHOLD = 2;

/**
 * Calcule le pourcentage de remplissage de la jauge (0 à 100) à partir du
 * nombre de règles validées et du total de règles.
 */
export function calculateStrengthFillPercent(
  passedCount: number,
  totalCount: number
): number {
  if (totalCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(passedCount, totalCount));
  return (clamped / totalCount) * 100;
}

/**
 * Détermine le niveau de robustesse (`Faible`, `Moyen`, `Robuste`), sa couleur
 * et le pourcentage de remplissage de la barre.
 */
export function resolvePasswordStrengthMeta(
  passedCount: number,
  totalCount: number,
  primitives: PrimitivesTokens
): PasswordStrengthMeta {
  const fillPercent = calculateStrengthFillPercent(passedCount, totalCount);

  if (passedCount <= WEAK_RULES_THRESHOLD) {
    return {
      tier: 'weak',
      label: 'Faible',
      color: primitives.color_red_500,
      fillPercent,
    };
  }

  if (passedCount < totalCount) {
    return {
      tier: 'medium',
      label: 'Moyen',
      color: primitives.color_orange_500,
      fillPercent,
    };
  }

  return {
    tier: 'strong',
    label: 'Robuste',
    color: primitives.color_green_500,
    fillPercent,
  };
}

/**
 * Résout les styles de l'icône et du libellé d'une règle selon sa validité.
 */
export function resolvePasswordRuleItemStyle(
  isValid: boolean,
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedPasswordRuleStyle {
  return {
    iconStyle: {
      color: isValid
        ? primitives.color_green_500
        : colors['colors_text_secondary'],
    },
    textStyle: {
      color: isValid
        ? colors['colors_text_primary']
        : colors['colors_text_secondary'],
    },
  };
}

/** Convertit un pourcentage numérique en `DimensionValue` pour la largeur de barre. */
export function toFillWidthDimension(fillPercent: number): DimensionValue {
  return `${fillPercent}%` as DimensionValue;
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const passwordStrengthChecklistStyles = StyleSheet.create({
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
    marginBottom: 6,
  } as ViewStyle,
  strengthBarBackground: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  } as ViewStyle,
  strengthBarFill: {
    height: '100%',
    borderRadius: 2,
  } as ViewStyle,
  strengthLabel: {
    fontSize: 11,
    fontWeight: '600',
    minWidth: 48,
    textAlign: 'right',
  } as TextStyle,
  rulesList: {
    paddingHorizontal: 4,
    marginVertical: 4,
    gap: 4,
  } as ViewStyle,
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  } as ViewStyle,
  ruleIcon: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 14,
  } as TextStyle,
  ruleText: {
    fontSize: 12,
    lineHeight: 16,
  } as TextStyle,
});
