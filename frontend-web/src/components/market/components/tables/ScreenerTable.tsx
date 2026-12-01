// ScreenerTable.tsx
'use client';

import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { useRouter } from 'next/navigation';

import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { PercentageBadge } from '@/components/ui/PercentageBadge';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/ThemeContext';
import { ThemeColors } from '@/theme';
import {
  ResolvedScreenerTableTheme,
  SCREENER_COLUMNS,
  SCREENER_HEADER_CELL_STYLE_BY_KEY,
  SKELETON_ROWS,
  ScreenerHeaderColumnConfig,
  ScreenerItem,
  SortField,
  SortOrder,
  computeScreenerValuation,
  formatScreenerCurrencyPnL,
  formatScreenerPrice,
  formatScreenerQuantity,
  resolveScreenerTableTheme,
  screenerTableStyles as styles,
} from './screener-table.styles';

export type {
  ScreenerItem,
  SortField,
  SortOrder,
} from './screener-table.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface ScreenerTableProps {
  /** Lignes d'actifs et positions affichées dans le screener. */
  items: ScreenerItem[];
  /** Affiche l'état squelette lorsque `true`. */
  isLoading?: boolean;
  /** Message d'erreur affiché lorsqu'une requête a échoué. */
  errorMessage?: string | null;
  /** Action de relance affichée en cas d'erreur. */
  onRetry?: () => void;
  /** Colonne de tri active. */
  sortField?: SortField;
  /** Sens du tri actif (`"asc"` ou `"desc"`). */
  sortOrder?: SortOrder;
  /** Callback déclenché au clic sur une colonne triable. */
  onSort?: (field: SortField) => void;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface SortIndicatorProps {
  field: SortField;
  sortField?: SortField;
  sortOrder?: SortOrder;
  indicatorStyle: StyleProp<TextStyle>;
}

/** Indicateur directionnel (`▲` / `▼`) affiché sur la colonne triée. */
const SortIndicator: React.FC<SortIndicatorProps> = React.memo(
  ({ field, sortField, sortOrder, indicatorStyle }) => {
    if (sortField !== field) return null;
    return (
      <Text style={[styles.sortIndicator, indicatorStyle]}>
        {sortOrder === 'asc' ? ' ▲' : ' ▼'}
      </Text>
    );
  }
);
SortIndicator.displayName = 'SortIndicator';

interface HeaderColumnCellProps {
  column: ScreenerHeaderColumnConfig;
  sortField?: SortField;
  sortOrder?: SortOrder;
  themed: ResolvedScreenerTableTheme;
  onSort?: (field: SortField) => void;
}

/** Cellule d'en-tête (cliquable si triable, statique sinon). */
const HeaderColumnCell: React.FC<HeaderColumnCellProps> = React.memo(
  ({ column, sortField, sortOrder, themed, onSort }) => {
    const handlePress = useCallback(() => {
      if (column.sortField) {
        onSort?.(column.sortField);
      }
    }, [column.sortField, onSort]);

    const cellStyle: ViewStyle[] = [
      styles.headerCell,
      SCREENER_HEADER_CELL_STYLE_BY_KEY[column.key],
    ];

    const content = (
      <Text
        style={[styles.headerText, themed.headerTextThemeStyle]}
        numberOfLines={1}
      >
        {column.label}
        {column.sortField ? (
          <SortIndicator
            field={column.sortField}
            sortField={sortField}
            sortOrder={sortOrder}
            indicatorStyle={themed.sortIndicatorThemeStyle}
          />
        ) : null}
      </Text>
    );

    if (column.sortField) {
      return (
        <Pressable
          accessibilityRole="button"
          onPress={handlePress}
          style={cellStyle}
        >
          {content}
        </Pressable>
      );
    }

    return <View style={cellStyle}>{content}</View>;
  }
);
HeaderColumnCell.displayName = 'HeaderColumnCell';

interface ScreenerTableHeaderProps {
  sortField?: SortField;
  sortOrder?: SortOrder;
  themed: ResolvedScreenerTableTheme;
  onSort?: (field: SortField) => void;
}

/** Bandeau d'en-tête du tableau du screener. */
const ScreenerTableHeader: React.FC<ScreenerTableHeaderProps> = React.memo(
  ({ sortField, sortOrder, themed, onSort }) => (
    <View style={[styles.headerRow, themed.headerRowThemeStyle]}>
      {SCREENER_COLUMNS.map((column) => (
        <HeaderColumnCell
          key={column.key}
          column={column}
          sortField={sortField}
          sortOrder={sortOrder}
          themed={themed}
          onSort={onSort}
        />
      ))}
    </View>
  )
);
ScreenerTableHeader.displayName = 'ScreenerTableHeader';

interface ScreenerSkeletonStateProps {
  skeletonRowStyle: StyleProp<ViewStyle>;
}

/** État squelette affiché pendant le chargement initial des lignes. */
const ScreenerSkeletonState: React.FC<ScreenerSkeletonStateProps> = React.memo(
  ({ skeletonRowStyle }) => (
    <View style={styles.skeletonContainer}>
      {SKELETON_ROWS.map((idx) => (
        <View
          key={idx}
          style={[styles.skeletonRow, skeletonRowStyle]}
        />
      ))}
    </View>
  )
);
ScreenerSkeletonState.displayName = 'ScreenerSkeletonState';

interface ScreenerFeedbackStateProps {
  message: string;
  textStyle: StyleProp<TextStyle>;
  onRetry?: () => void;
}

/** État d'erreur ou d'absence de résultat avec action de relance optionnelle. */
const ScreenerFeedbackState: React.FC<ScreenerFeedbackStateProps> = React.memo(
  ({ message, textStyle, onRetry }) => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, textStyle]}>{message}</Text>
      {onRetry ? (
        <Button
          label="Réessayer"
          variant="outline"
          shape="rounded"
          size="sm"
          onPress={onRetry}
          style={styles.retryBtn}
        />
      ) : null}
    </View>
  )
);
ScreenerFeedbackState.displayName = 'ScreenerFeedbackState';

interface ScreenerDataRowProps {
  item: ScreenerItem;
  colors: ThemeColors;
  themed: ResolvedScreenerTableTheme;
  onNavigateTrade: (symbol: string) => void;
}

/** Ligne de données représentant un actif et sa position dans le screener. */
const ScreenerDataRow: React.FC<ScreenerDataRowProps> = React.memo(
  ({ item, colors, themed, onNavigateTrade }) => {
    const totalValuation = useMemo(
      () => computeScreenerValuation(item.quantity, item.currentPrice),
      [item.quantity, item.currentPrice]
    );

    const isPositivePnL = item.unrealizedPnL >= 0;
    const pnlColor = isPositivePnL
      ? colors['colors_badge_up']
      : colors['colors_badge_down'];

    const formattedAvgPrice = useMemo(
      () => formatScreenerPrice(item.avgPrice),
      [item.avgPrice]
    );
    const formattedCurrentPrice = useMemo(
      () => formatScreenerPrice(item.currentPrice),
      [item.currentPrice]
    );
    const formattedValuation = useMemo(
      () => formatScreenerPrice(totalValuation),
      [totalValuation]
    );
    const formattedQuantity = useMemo(
      () => formatScreenerQuantity(item.quantity),
      [item.quantity]
    );
    const formattedPnL = useMemo(
      () => formatScreenerCurrencyPnL(item.unrealizedPnL),
      [item.unrealizedPnL]
    );

    const pnlColorStyle: StyleProp<TextStyle> = useMemo(
      () => ({ color: pnlColor }),
      [pnlColor]
    );

    const handleManagePress = useCallback(() => {
      onNavigateTrade(item.symbol);
    }, [onNavigateTrade, item.symbol]);

    return (
      <View style={[styles.dataRow, themed.dataRowThemeStyle]}>
        <View style={[styles.cell, styles.colAsset]}>
          <MarketTickerInfo
            title={item.name}
            subtitle={item.symbol}
            size="md"
            emphasis="title"
            iconBoxStyle={styles.tickerIconBox}
          />
        </View>

        <View style={[styles.cell, styles.colPru]}>
          <Text
            style={[styles.numericValue, themed.numericValueThemeStyle]}
            numberOfLines={1}
          >
            {formattedAvgPrice}
          </Text>
        </View>

        <View style={[styles.cell, styles.colCurrentPrice]}>
          <Text
            style={[styles.numericValue, themed.numericValueThemeStyle]}
            numberOfLines={1}
          >
            {formattedCurrentPrice}
          </Text>
        </View>

        <View style={[styles.cell, styles.colValuation]}>
          <Text
            style={[styles.numericValue, themed.numericValueThemeStyle]}
            numberOfLines={1}
          >
            {formattedValuation}
          </Text>
          <Text
            style={[styles.subText, themed.subTextThemeStyle]}
            numberOfLines={1}
          >
            {formattedQuantity}
          </Text>
        </View>

        <View style={[styles.cell, styles.colPnlDollar]}>
          <Text
            style={[styles.numericValue, pnlColorStyle]}
            numberOfLines={1}
          >
            {formattedPnL}
          </Text>
        </View>

        <View style={[styles.cell, styles.colPnlPercent]}>
          <PercentageBadge
            value={item.pnlPercent}
            style={styles.badgeOverride}
          />
        </View>

        <View style={[styles.cell, styles.colAction]}>
          <Button
            label="Gérer"
            variant="outline"
            shape="rounded"
            size="sm"
            onPress={handleManagePress}
            labelStyle={themed.actionButtonLabelStyle}
            style={[styles.actionBtn, themed.actionButtonStyle]}
          />
        </View>
      </View>
    );
  }
);
ScreenerDataRow.displayName = 'ScreenerDataRow';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Tableau triable du screener affichant les positions, cours, valorisations,
 * P&L latents et l'accès direct à l'écran de passage d'ordres (`/trade`).
 */
export const ScreenerTable: React.FC<ScreenerTableProps> = React.memo(
  ({
    items,
    isLoading = false,
    errorMessage = null,
    onRetry,
    sortField,
    sortOrder,
    onSort,
  }) => {
    const router = useRouter();
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolveScreenerTableTheme(colors, primitives),
      [colors, primitives]
    );

    const handleNavigateTrade = useCallback(
      (symbol: string) => {
        router.push(`/trade?symbol=${encodeURIComponent(symbol)}`);
      },
      [router]
    );

    const renderBody = () => {
      if (isLoading) {
        return (
          <ScreenerSkeletonState
            skeletonRowStyle={themed.skeletonRowThemeStyle}
          />
        );
      }

      if (errorMessage) {
        return (
          <ScreenerFeedbackState
            message={errorMessage}
            textStyle={themed.emptyTextThemeStyle}
            onRetry={onRetry}
          />
        );
      }

      if (items.length === 0) {
        return (
          <ScreenerFeedbackState
            message="Aucun actif ne correspond à votre recherche."
            textStyle={themed.emptyTextThemeStyle}
          />
        );
      }

      return items.map((item) => (
        <ScreenerDataRow
          key={item.id}
          item={item}
          colors={colors}
          themed={themed}
          onNavigateTrade={handleNavigateTrade}
        />
      ));
    };

    return (
      <View style={styles.tableWrapper}>
        <ScreenerTableHeader
          sortField={sortField}
          sortOrder={sortOrder}
          themed={themed}
          onSort={onSort}
        />
        {renderBody()}
      </View>
    );
  }
);
ScreenerTable.displayName = 'ScreenerTable';

export default ScreenerTable;
