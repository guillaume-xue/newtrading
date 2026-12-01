// src/components/auth/passwordRules.ts

/* ============================================================================
 * Types & Constantes des règles de sécurité du mot de passe
 * ========================================================================== */

export interface PasswordRuleStatus {
  /** Identifiant unique de la règle (ex. `"length"`, `"lower"`). */
  id: string;
  /** Libellé affiché à l'utilisateur dans la checklist. */
  label: string;
  /** Indique si le mot de passe courant satisfait la règle. */
  valid: boolean;
}

export type PasswordRuleResult = PasswordRuleStatus;

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;
export const ALLOWED_SPECIAL_CHARS = '@#$%^&+=!._-';

const LOWERCASE_REGEX = /[a-z]/;
const UPPERCASE_REGEX = /[A-Z]/;
const DIGIT_REGEX = /[0-9]/;
const SPECIAL_CHARS_REGEX = /[@#$%^&+=!._-]/;

/* ============================================================================
 * Fonctions d'évaluation
 * ========================================================================== */

/**
 * Évalue individuellement chaque règle de complexité d'un mot de passe
 * pour l'affichage dans `PasswordStrengthChecklist`.
 */
export function evaluatePasswordRules(password: string): PasswordRuleStatus[] {
  const safePassword = password ?? '';

  return [
    {
      id: 'length',
      label: `${MIN_PASSWORD_LENGTH} à ${MAX_PASSWORD_LENGTH} caractères`,
      valid:
        safePassword.length >= MIN_PASSWORD_LENGTH &&
        safePassword.length <= MAX_PASSWORD_LENGTH,
    },
    {
      id: 'lower',
      label: 'Une lettre minuscule',
      valid: LOWERCASE_REGEX.test(safePassword),
    },
    {
      id: 'upper',
      label: 'Une lettre majuscule',
      valid: UPPERCASE_REGEX.test(safePassword),
    },
    {
      id: 'digit',
      label: 'Un chiffre',
      valid: DIGIT_REGEX.test(safePassword),
    },
    {
      id: 'special',
      label: `Un caractère spécial (${ALLOWED_SPECIAL_CHARS})`,
      valid: SPECIAL_CHARS_REGEX.test(safePassword),
    },
  ];
}

/** Retourne `true` si toutes les règles de mot de passe sont validées. */
export function isPasswordCompliant(password: string): boolean {
  return evaluatePasswordRules(password).every((rule) => rule.valid);
}

/** Compte le nombre de règles actuellement validées dans une liste évaluée. */
export function countValidPasswordRules(rules: readonly PasswordRuleStatus[]): number {
  return rules.reduce((count, rule) => (rule.valid ? count + 1 : count), 0);
}
