// components/table/MarketOverviewTable.tsx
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
  COLUMN_STYLE_BY_KEY,
  MARKET_OVERVIEW_COLUMNS,
  ResolvedMarketOverviewTableTheme,
  marketOverviewTableStyles as styles,
  resolveMarketOverviewTableTheme,
} from './market-overview-table.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketOverviewTableProps {
  /** Lignes du tableau (typiquement une liste de composants `MarketOverviewRow`). */
  children: React.ReactNode;
  /** Styles additionnels appliqués au conteneur du tableau. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface MarketOverviewTableHeaderProps {
  themed: ResolvedMarketOverviewTableTheme;
}

/** En-tête horizontal des colonnes du tableau de synthèse des marchés. */
const MarketOverviewTableHeader: React.FC<MarketOverviewTableHeaderProps> =
  React.memo(({ themed }) => (
    <View style={[styles.headerRow, themed.headerRowThemeStyle]}>
      {MARKET_OVERVIEW_COLUMNS.map((column) => (
        <Text
          key={column.key}
          style={[
            styles.headerCell,
            COLUMN_STYLE_BY_KEY[column.key],
            themed.headerCellThemeStyle,
          ]}
          numberOfLines={1}
        >
          {column.label}
        </Text>
      ))}
    </View>
  ));
MarketOverviewTableHeader.displayName = 'MarketOverviewTableHeader';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Conteneur tabulaire thématisé regroupant l'en-tête des colonnes (`Actif`,
 * `Tendance 7j`, `Prix`, `24h %`, `Volume 24h`) et les lignes `MarketOverviewRow`.
 */
export const MarketOverviewTable: React.FC<MarketOverviewTableProps> =
  React.memo(({ children, style }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolveMarketOverviewTableTheme(colors, primitives),
      [colors, primitives]
    );

    return (
      <View style={[styles.container, themed.containerThemeStyle, style]}>
        <MarketOverviewTableHeader themed={themed} />
        <View>{children}</View>
      </View>
    );
  });
MarketOverviewTable.displayName = 'MarketOverviewTable';

export default MarketOverviewTable;
