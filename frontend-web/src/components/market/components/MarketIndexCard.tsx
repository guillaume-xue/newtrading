// components/features/market/components/MarketIndexCard.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
} from 'react-native';

import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { FinancialValue } from '@/components/ui/FinancialValue';
import { PercentageBadge } from '@/components/ui/PercentageBadge';
import { TradingChart } from '@/components/market/components/TradingChart';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  CardType,
  ResolvedMarketIndexCardTheme,
  formatCardEquivalentAmount,
  formatCardPoints,
  marketIndexCardStyles as styles,
  parseCardNumericChange,
  resolveCardIsPositiveChange,
  resolveMarketIndexCardTheme,
} from './market-index-card.styles';

export type { CardType } from './market-index-card.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketIndexCardProps {
  /** Symbole de l'actif utilisé pour le sparkline (repli sur `indexName`). */
  symbol?: string;
  /** Pays, zone ou catégorie affiché en titre d'information. */
  countryOrCategory: string;
  /** Nom complet de l'indice ou de l'actif. */
  indexName: string;
  /** Valeur en points (utilisée lorsque `cardType !== "crypto"`). */
  points: number | string;
  /** Unité associée aux points (par défaut `"pts"`). */
  pointsUnit?: string;
  /** Montant équivalent (utilisé lorsque `cardType === "crypto"`). */
  equivalentAmount: number | string;
  /** Variation en pourcentage. */
  changePercent: number | string;
  /** Styles additionnels sur la carte. */
  style?: StyleProp<ViewStyle>;
  /** Type de carte (`"index"`, `"stock"` ou `"crypto"`). */
  cardType?: CardType;
  /** Callback déclenché lors d'un clic sur la carte. */
  onPress?: () => void;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface CryptoAmountSummaryProps {
  formattedAmount: string;
  changePercent: number | string;
  themed: ResolvedMarketIndexCardTheme;
}

/** Affiche le montant équivalent et la variation pour le mode `crypto`. */
const CryptoAmountSummary: React.FC<CryptoAmountSummaryProps> = React.memo(
  ({ formattedAmount, changePercent, themed }) => (
    <View style={[styles.amountColumn, themed.amountColumnThemeStyle]}>
      <Text
        style={[styles.amountText, themed.amountTextThemeStyle]}
        numberOfLines={1}
      >
        {formattedAmount}
      </Text>
      <FinancialValue
        value={changePercent}
        type="percent"
        showArrow={false}
        size="md"
      />
    </View>
  )
);
CryptoAmountSummary.displayName = 'CryptoAmountSummary';

interface IndexPointsRowProps {
  formattedPoints: string;
  pointsUnit: string;
  themed: ResolvedMarketIndexCardTheme;
}

/** Affiche la cotation en points et son unité (`pts`). */
const IndexPointsRow: React.FC<IndexPointsRowProps> = React.memo(
  ({ formattedPoints, pointsUnit, themed }) => (
    <View style={[styles.pointsRow, themed.pointsRowThemeStyle]}>
      <Text style={[styles.pointsValue, themed.pointsValueThemeStyle]}>
        {formattedPoints}
      </Text>
      <Text style={[styles.pointsUnit, themed.pointsUnitThemeStyle]}>
        {pointsUnit}
      </Text>
    </View>
  )
);
IndexPointsRow.displayName = 'IndexPointsRow';

interface IndexSparklineSectionProps {
  chartSymbol: string;
  themed: ResolvedMarketIndexCardTheme;
}

/** Affiche le mini-graphique (`sparkline`) pour les cartes de type `index`. */
const IndexSparklineSection: React.FC<IndexSparklineSectionProps> = React.memo(
  ({ chartSymbol, themed }) => (
    <View style={[styles.chartWrapper, themed.chartWrapperThemeStyle]}>
      <TradingChart
        symbol={chartSymbol}
        themeMode={themed.effectiveThemeMode}
        chartType="area"
        activeTool="crosshair"
        disableZoom
        sparkline
        selectedRange="1D"
        lineColor={themed.chartLineColor}
        topColor={themed.chartTopColor}
        bottomColor={themed.chartBottomColor}
      />
    </View>
  )
);
IndexSparklineSection.displayName = 'IndexSparklineSection';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Carte de marché modulable (`index`, `stock`, `crypto`) présentant les
 * informations d'actif, la variation et, pour les indices, un sparkline 1D.
 */
export const MarketIndexCard: React.FC<MarketIndexCardProps> = React.memo(
  ({
    countryOrCategory,
    symbol,
    indexName,
    points,
    pointsUnit = 'pts',
    equivalentAmount,
    changePercent,
    style,
    cardType = 'index',
    onPress,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const isPositive = useMemo(() => {
      const numericChange = parseCardNumericChange(changePercent);
      return resolveCardIsPositiveChange(numericChange);
    }, [changePercent]);

    const formattedPoints = useMemo(
      () => formatCardPoints(points),
      [points]
    );

    const formattedAmount = useMemo(
      () => formatCardEquivalentAmount(equivalentAmount),
      [equivalentAmount]
    );

    const themed = useMemo(
      () =>
        resolveMarketIndexCardTheme({
          colors,
          primitives,
          isDark,
          isPositive,
        }),
      [colors, primitives, isDark, isPositive]
    );

    const isCrypto = cardType === 'crypto';
    const chartSymbol = symbol ?? indexName;

    return (
      <TouchableOpacity
        activeOpacity={onPress ? 0.8 : 1}
        onPress={onPress}
        style={[
          styles.card,
          themed.cardThemeStyle,
          style,
        ]}
      >
        <View style={styles.topRow}>
          <MarketTickerInfo
            title={countryOrCategory}
            subtitle={indexName}
            emphasis="subtitle"
          />

          {isCrypto ? (
            <CryptoAmountSummary
              formattedAmount={formattedAmount}
              changePercent={changePercent}
              themed={themed}
            />
          ) : (
            <PercentageBadge value={changePercent} />
          )}
        </View>

        {!isCrypto ? (
          <IndexPointsRow
            formattedPoints={formattedPoints}
            pointsUnit={pointsUnit}
            themed={themed}
          />
        ) : null}

        {cardType === 'index' ? (
          <IndexSparklineSection
            chartSymbol={chartSymbol}
            themed={themed}
          />
        ) : null}
      </TouchableOpacity>
    );
  }
);
MarketIndexCard.displayName = 'MarketIndexCard';

export default MarketIndexCard;
