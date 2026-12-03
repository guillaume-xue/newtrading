// src/components/ui/PercentageBadge.tsx
'use client';

import React, { useMemo } from 'react';
import { View, Text, StyleProp, ViewStyle, TextStyle } from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  BadgeDirection,
  formatPercentageBadgeValue,
  percentageBadgeStyles as styles,
  resolveBadgeIsUp,
  resolvePercentageBadgeThemeStyle,
} from './percentage-badge.styles';

export type { BadgeDirection } from './percentage-badge.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PercentageBadgeProps {
  /** Valeur numérique ou chaîne préformatée du pourcentage. */
  value: number | string;
  /** Force la direction (`up` ou `down`) indépendamment du signe de `value`. */
  direction?: BadgeDirection;
  /** Nombre de décimales affichées pour une valeur numérique. */
  decimals?: number;
  /** Affiche une bordure fine colorée selon la direction. */
  bordered?: boolean;
  /** Styles additionnels du conteneur du badge. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels du texte du badge. */
  textStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Badge compact affichant une variation en pourcentage avec fond teinté,
 * bordure optionnelle et police tabulaire (`tabular-nums`).
 */
export const PercentageBadge: React.FC<PercentageBadgeProps> = React.memo(
  ({
    value,
    direction,
    decimals = 2,
    bordered = false,
    style,
    textStyle,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const isUp = useMemo(
      () => resolveBadgeIsUp(value, direction),
      [value, direction]
    );

    const displayValue = useMemo(
      () => formatPercentageBadgeValue(value, isUp, decimals),
      [value, isUp, decimals]
    );

    const themed = useMemo(
      () =>
        resolvePercentageBadgeThemeStyle(isUp, bordered, colors, primitives),
      [isUp, bordered, colors, primitives]
    );

    return (
      <View
        style={[styles.container, themed.containerStyle, style]}
        accessibilityLabel={displayValue}
      >
        <Text
          style={[styles.text, { color: themed.textColor }, textStyle]}
          numberOfLines={1}
        >
          {displayValue}
        </Text>
      </View>
    );
  }
);
PercentageBadge.displayName = 'PercentageBadge';

export default PercentageBadge;
