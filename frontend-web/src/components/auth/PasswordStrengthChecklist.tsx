// src/components/auth/PasswordStrengthChecklist.tsx
'use client';

import React, { useMemo } from 'react';
import { View, Text } from 'react-native';

import { PasswordRuleStatus } from './passwordRules';
import { useAppTheme } from '@/theme/ThemeContext';
import { PrimitivesTokens, ThemeColors } from '@/theme';
import {
  PasswordStrengthMeta,
  passwordStrengthChecklistStyles as styles,
  resolvePasswordRuleItemStyle,
  resolvePasswordStrengthMeta,
  toFillWidthDimension,
} from './password-strength-checklist.styles';

export type {
  PasswordStrengthTier,
  PasswordStrengthMeta,
} from './password-strength-checklist.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PasswordStrengthChecklistProps {
  /** Valeur courante du mot de passe (contrôle l'affichage de la jauge). */
  password: string;
  /** Liste des règles évaluées à afficher sous forme de checklist. */
  rules: PasswordRuleStatus[];
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface PasswordStrengthMeterProps {
  trackBackgroundColor: string;
  meta: PasswordStrengthMeta;
}

/** Barre de progression et libellé de robustesse du mot de passe. */
const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = React.memo(
  ({ trackBackgroundColor, meta }) => {
    const fillStyle = useMemo(
      () => ({
        width: toFillWidthDimension(meta.fillPercent),
        backgroundColor: meta.color,
      }),
      [meta.fillPercent, meta.color]
    );

    return (
      <View style={styles.strengthContainer}>
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(meta.fillPercent),
          }}
          style={[
            styles.strengthBarBackground,
            { backgroundColor: trackBackgroundColor },
          ]}
        >
          <View style={[styles.strengthBarFill, fillStyle]} />
        </View>
        <Text style={[styles.strengthLabel, { color: meta.color }]}>
          {meta.label}
        </Text>
      </View>
    );
  }
);
PasswordStrengthMeter.displayName = 'PasswordStrengthMeter';

interface PasswordRuleRowProps {
  rule: PasswordRuleStatus;
  colors: ThemeColors;
  primitives: PrimitivesTokens;
}

/** Ligne individuelle d'une règle de sécurité (`✓` si valide, `•` sinon). */
const PasswordRuleRow: React.FC<PasswordRuleRowProps> = React.memo(
  ({ rule, colors, primitives }) => {
    const ruleStyle = useMemo(
      () => resolvePasswordRuleItemStyle(rule.valid, colors, primitives),
      [rule.valid, colors, primitives]
    );

    return (
      <View
        style={styles.ruleItem}
        accessibilityState={{ checked: rule.valid }}
      >
        <Text style={[styles.ruleIcon, ruleStyle.iconStyle]}>
          {rule.valid ? '✓' : '•'}
        </Text>
        <Text style={[styles.ruleText, ruleStyle.textStyle]}>
          {rule.label}
        </Text>
      </View>
    );
  }
);
PasswordRuleRow.displayName = 'PasswordRuleRow';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Affiche la jauge de robustesse du mot de passe et la liste des critères
 * requis lors de la création ou modification d'un compte.
 */
export const PasswordStrengthChecklist: React.FC<PasswordStrengthChecklistProps> =
  React.memo(({ password, rules }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const passedCount = useMemo(
      () => rules.reduce((acc, rule) => (rule.valid ? acc + 1 : acc), 0),
      [rules]
    );

    const strengthMeta = useMemo(
      () => resolvePasswordStrengthMeta(passedCount, rules.length, primitives),
      [passedCount, rules.length, primitives]
    );

    const hasPasswordInput = (password?.length ?? 0) > 0;

    return (
      <View>
        {hasPasswordInput ? (
          <PasswordStrengthMeter
            trackBackgroundColor={colors['colors_bg_primary']}
            meta={strengthMeta}
          />
        ) : null}

        <View style={styles.rulesList}>
          {rules.map((rule) => (
            <PasswordRuleRow
              key={rule.id}
              rule={rule}
              colors={colors}
              primitives={primitives}
            />
          ))}
        </View>
      </View>
    );
  }
);
PasswordStrengthChecklist.displayName = 'PasswordStrengthChecklist';

export default PasswordStrengthChecklist;
