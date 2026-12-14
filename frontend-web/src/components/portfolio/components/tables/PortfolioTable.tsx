// PortfolioTable.tsx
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
  PORTFOLIO_COLUMN_STYLE_BY_KEY,
  PORTFOLIO_TABLE_COLUMNS,
  ResolvedPortfolioTableTheme,
  portfolioTableStyles as styles,
  resolvePortfolioTableTheme,
} from './portfolio-table.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PortfolioTableProps {
  /** Lignes du tableau (typiquement une liste de composants `PortfolioPositionRow`). */
  children: React.ReactNode;
  /** Styles additionnels appliqués au conteneur du tableau. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface PortfolioTableHeaderProps {
  themed: ResolvedPortfolioTableTheme;
}

/** En-tête des 7 colonnes du tableau des positions du portefeuille. */
const PortfolioTableHeader: React.FC<PortfolioTableHeaderProps> = React.memo(
  ({ themed }) => (
    <View style={[styles.headerRow, themed.headerRowThemeStyle]}>
      {PORTFOLIO_TABLE_COLUMNS.map((column) => (
        <Text
          key={column.key}
          style={[
            styles.headerCell,
            PORTFOLIO_COLUMN_STYLE_BY_KEY[column.key],
            themed.headerCellThemeStyle,
          ]}
          numberOfLines={1}
        >
          {column.label}
        </Text>
      ))}
    </View>
  )
);
PortfolioTableHeader.displayName = 'PortfolioTableHeader';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Conteneur tabulaire thématisé regroupant l'en-tête des colonnes des positions
 * et les lignes `PortfolioPositionRow` du portefeuille.
 */
export const PortfolioTable: React.FC<PortfolioTableProps> = React.memo(
  ({ children, style }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolvePortfolioTableTheme(colors, primitives),
      [colors, primitives]
    );

    return (
      <View style={[styles.container, themed.containerThemeStyle, style]}>
        <PortfolioTableHeader themed={themed} />
        <View>{children}</View>
      </View>
    );
  }
);
PortfolioTable.displayName = 'PortfolioTable';

export default PortfolioTable;
