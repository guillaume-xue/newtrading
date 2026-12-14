// src/components/ui/FinancialValue.tsx
'use client';

import React, { useMemo } from 'react';
import { View, Text, StyleProp, ViewStyle, TextStyle } from 'react-native';
import Image from 'next/image';

import CaretUp from '@/assets/icons/caret-up.svg';
import CaretDown from '@/assets/icons/caret-down.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  FinancialDirection,
  FinancialValueSize,
  FinancialValueType,
  financialValueStyles as styles,
  formatFinancialValue,
  resolveArrowSize,
  resolveFinancialColor,
  resolveFinancialIsUp,
} from './financial-value.styles';

export type {
  FinancialDirection,
  FinancialValueSize,
  FinancialValueType,
} from './financial-value.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface FinancialValueProps {
  /** Valeur numérique ou chaîne préformatée à afficher. */
  value: number | string;
  /** Type d'affichage : montant (`amount`) ou pourcentage (`percent`). */
  type?: FinancialValueType;
  /** Force la direction (`up` ou `down`) indépendamment du signe de `value`. */
  direction?: FinancialDirection;
  /** Affiche ou masque la flèche directionnelle (actif par défaut pour `percent`). */
  showArrow?: boolean;
  /** Symbole ou code devise lorsque `type="amount"`. */
  currency?: string;
  /** Nombre de décimales affichées pour une valeur numérique. */
  decimals?: number;
  /** Taille typographique et iconographique (`sm`, `md`, `lg`). */
  size?: FinancialValueSize;
  /** Styles additionnels du conteneur. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels du texte. */
  textStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Affiche un montant ou un pourcentage financier coloré avec alignement
 * tabulaire (`tabular-nums`) et indicateur de direction optionnel.
 */
export const FinancialValue: React.FC<FinancialValueProps> = React.memo(
  ({
    value,
    type = 'amount',
    direction,
    showArrow,
    currency = '$',
    decimals = 2,
    size = 'md',
    style,
    textStyle,
  }) => {
    const { theme } = useAppTheme();
    const { colors } = theme;

    const isUp = useMemo(
      () => resolveFinancialIsUp(value, direction),
      [value, direction]
    );

    const displayArrow = showArrow !== undefined ? showArrow : type === 'percent';

    const displayValue = useMemo(
      () =>
        formatFinancialValue({
          value,
          type,
          isUp,
          currency,
          decimals,
        }),
      [value, type, isUp, currency, decimals]
    );

    const color = useMemo(
      () => resolveFinancialColor(isUp, colors),
      [isUp, colors]
    );

    const arrowSize = useMemo(() => resolveArrowSize(size), [size]);

    return (
      <View
        style={[styles.container, style]}
        accessibilityLabel={displayValue}
      >
        {displayArrow ? (
          <View style={styles.arrowWrapper}>
            <Image
              src={isUp ? CaretUp : CaretDown}
              width={arrowSize}
              height={arrowSize}
              alt=""
            />
          </View>
        ) : null}

        <Text
          style={[
            styles.text,
            styles[`text_${size}`],
            { color },
            textStyle,
          ]}
          numberOfLines={1}
        >
          {displayValue}
        </Text>
      </View>
    );
  }
);
FinancialValue.displayName = 'FinancialValue';

export default FinancialValue;
