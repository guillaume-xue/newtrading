// components/features/market/components/MarketTickerItem.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

import { FinancialValue } from '@/components/ui/FinancialValue';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  formatTickerItemPrice,
  marketTickerItemStyles as styles,
  resolveMarketTickerItemThemeStyle,
} from './market-ticker-item.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketTickerItemProps {
  /** Nom ou symbole de l'actif affiché dans le bandeau (ex. `"SPY"`, `"BTC"`). */
  name: string;
  /** Prix courant sous forme numérique ou déjà formatée. */
  price: number | string;
  /** Variation en pourcentage affichée via `FinancialValue`. */
  changePercent: number | string;
  /** Nombre de décimales lorsque `price` est numérique (par défaut `2`). */
  priceDecimals?: number;
  /** Style personnalisé pour le conteneur horizontal. */
  style?: StyleProp<ViewStyle>;
  /** Style personnalisé pour le nom / symbole de l'actif. */
  nameStyle?: StyleProp<TextStyle>;
  /** Style personnalisé pour le prix formaté. */
  priceStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Élément compact d'un bandeau de cotations (`ticker`) affichant le symbole,
 * le prix formaté et la variation en pourcentage avec flèche directionnelle.
 */
export const MarketTickerItem: React.FC<MarketTickerItemProps> = React.memo(
  ({
    name,
    price,
    changePercent,
    priceDecimals = 2,
    style,
    nameStyle,
    priceStyle,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const formattedPrice = useMemo(
      () => formatTickerItemPrice(price, priceDecimals),
      [price, priceDecimals]
    );

    const themed = useMemo(
      () => resolveMarketTickerItemThemeStyle(colors, primitives),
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
            styles.name,
            themed.nameThemeStyle,
            nameStyle,
          ]}
          numberOfLines={1}
        >
          {name}
        </Text>

        <Text
          style={[
            styles.price,
            themed.priceThemeStyle,
            priceStyle,
          ]}
          numberOfLines={1}
        >
          {formattedPrice}
        </Text>

        <FinancialValue
          value={changePercent}
          type="percent"
          showArrow
          size="md"
        />
      </View>
    );
  }
);
MarketTickerItem.displayName = 'MarketTickerItem';

export default MarketTickerItem;
