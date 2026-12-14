// components/features/market/components/MarketCashInfo.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  formatCashAmount,
  marketCashInfoStyles as styles,
  resolveMarketCashInfoThemeStyle,
} from './market-cash-info.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketCashInfoProps {
  /** Libellé supérieur (ex. `"LIQUIDITÉS"`). */
  label: string;
  /** Montant sous forme numérique ou texte (ex. `100000` ou `"100 000,00 $"`). */
  amount: number | string;
  /** Devise affichée lorsque `amount` est numérique (par défaut `"$"`). */
  currency?: string;
  /** Nombre de décimales lorsque `amount` est numérique (par défaut `2`). */
  decimals?: number;
  /** Style personnalisé pour le conteneur. */
  style?: StyleProp<ViewStyle>;
  /** Style personnalisé pour le libellé. */
  labelStyle?: StyleProp<TextStyle>;
  /** Style personnalisé pour le montant. */
  amountStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Bloc compact affichant un libellé et un montant monétaire formaté (ex. le
 * solde de liquidités dans le header).
 */
export const MarketCashInfo: React.FC<MarketCashInfoProps> = React.memo(
  ({
    label,
    amount,
    currency = '$',
    decimals = 2,
    style,
    labelStyle,
    amountStyle,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const formattedAmount = useMemo(
      () => formatCashAmount(amount, currency, decimals),
      [amount, currency, decimals]
    );

    const themed = useMemo(
      () => resolveMarketCashInfoThemeStyle(colors, primitives),
      [colors, primitives]
    );

    return (
      <View
        style={[
          styles.container,
          themed.containerThemeStyle,
          style,
        ]}
      >
        <Text
          style={[
            styles.label,
            themed.labelThemeStyle,
            labelStyle,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <Text
          style={[
            styles.amount,
            themed.amountThemeStyle,
            amountStyle,
          ]}
          numberOfLines={1}
        >
          {formattedAmount}
        </Text>
      </View>
    );
  }
);
MarketCashInfo.displayName = 'MarketCashInfo';

export default MarketCashInfo;
