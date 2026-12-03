// components/table/WatchlistCompactRow.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  formatCompactChangeAmount,
  formatCompactChangePercent,
  formatCompactLastPrice,
  resolveWatchlistCompactRowTheme,
  watchlistCompactRowStyles as styles,
} from './watchlist-compact-row.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface WatchlistCompactRowProps {
  /** Symbole ou libellé court de l'actif suivi (ex. `"AAPL"`, `"BTC"`). */
  symbol: string;
  /** Dernier prix connu sous forme numérique ou déjà formatée. */
  lastPrice: number | string;
  /** Variation absolue déterminant la couleur de tendance. */
  changeAmount: number;
  /** Variation relative en pourcentage. */
  changePercent: number;
  /** Styles additionnels appliqués à la ligne. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface WatchlistSymbolCellProps {
  symbol: string;
}

/** Colonne gauche affichant l'identifiant compact de l'actif. */
const WatchlistSymbolCell: React.FC<WatchlistSymbolCellProps> = React.memo(
  ({ symbol }) => (
    <View style={styles.symbolGroup}>
      <MarketTickerInfo size="sm" title={symbol} />
    </View>
  )
);
WatchlistSymbolCell.displayName = 'WatchlistSymbolCell';

interface WatchlistMetricCellProps {
  value: string;
  baseStyle: TextStyle;
  themeStyle: TextStyle;
}

/** Cellule numérique alignée à droite pour le prix ou la variation. */
const WatchlistMetricCell: React.FC<WatchlistMetricCellProps> = React.memo(
  ({ value, baseStyle, themeStyle }) => (
    <Text style={[baseStyle, themeStyle]} numberOfLines={1}>
      {value}
    </Text>
  )
);
WatchlistMetricCell.displayName = 'WatchlistMetricCell';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Ligne compacte d'une watchlist affichant le symbole, le dernier cours, la
 * variation absolue et la variation en pourcentage.
 */
export const WatchlistCompactRow: React.FC<WatchlistCompactRowProps> =
  React.memo(
    ({
      symbol,
      lastPrice,
      changeAmount,
      changePercent,
      style,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const isUp = changeAmount >= 0;

      const themed = useMemo(
        () =>
          resolveWatchlistCompactRowTheme({
            colors,
            primitives,
            isUp,
          }),
        [colors, primitives, isUp]
      );

      const formattedLastPrice = useMemo(
        () => formatCompactLastPrice(lastPrice),
        [lastPrice]
      );

      const formattedChangeAmount = useMemo(
        () => formatCompactChangeAmount(changeAmount),
        [changeAmount]
      );

      const formattedChangePercent = useMemo(
        () => formatCompactChangePercent(changePercent),
        [changePercent]
      );

      return (
        <View style={[styles.row, themed.rowThemeStyle, style]}>
          <WatchlistSymbolCell symbol={symbol} />

          <WatchlistMetricCell
            value={formattedLastPrice}
            baseStyle={styles.priceText}
            themeStyle={themed.priceTextThemeStyle}
          />

          <WatchlistMetricCell
            value={formattedChangeAmount}
            baseStyle={styles.changeText}
            themeStyle={themed.trendTextThemeStyle}
          />

          <WatchlistMetricCell
            value={formattedChangePercent}
            baseStyle={styles.changePercentText}
            themeStyle={themed.trendTextThemeStyle}
          />
        </View>
      );
    }
  );
WatchlistCompactRow.displayName = 'WatchlistCompactRow';

export default WatchlistCompactRow;
