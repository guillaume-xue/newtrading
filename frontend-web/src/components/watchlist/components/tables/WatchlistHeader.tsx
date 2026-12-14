// components/table/WatchlistHeader.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  WATCHLIST_COLUMN_STYLE_BY_KEY,
  WATCHLIST_HEADER_COLUMNS,
  resolveWatchlistHeaderTheme,
  watchlistHeaderStyles as styles,
} from './watchlist-header.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface WatchlistHeaderProps {
  /** Styles additionnels appliqués à la ligne d'en-tête. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * En-tête compact d'une watchlist aligné sur les colonnes de
 * `WatchlistCompactRow` (`Symbole`, `Dernier`, `Chg`, `Chg %`).
 */
export const WatchlistHeader: React.FC<WatchlistHeaderProps> = React.memo(
  ({ style }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolveWatchlistHeaderTheme(colors, primitives),
      [colors, primitives]
    );

    return (
      <View style={[styles.headerRow, themed.headerRowThemeStyle, style]}>
        {WATCHLIST_HEADER_COLUMNS.map((column) => (
          <Text
            key={column.key}
            style={[
              styles.headerText,
              WATCHLIST_COLUMN_STYLE_BY_KEY[column.key],
              themed.headerTextThemeStyle,
            ]}
            numberOfLines={1}
          >
            {column.label}
          </Text>
        ))}
      </View>
    );
  }
);
WatchlistHeader.displayName = 'WatchlistHeader';

export default WatchlistHeader;
