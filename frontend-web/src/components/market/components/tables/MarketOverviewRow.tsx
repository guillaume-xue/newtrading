// components/features/market/components/MarketOverviewRow.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { TradingChart } from '@/components/market/components/TradingChart';
import { FinancialValue } from '@/components/ui/FinancialValue';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ResolvedMarketOverviewRowTheme,
  formatOverviewPrice,
  marketOverviewRowStyles as styles,
  parseOverviewNumericChange,
  resolveMarketOverviewRowTheme,
  resolveOverviewIsPositive,
} from './market-overview-row.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketOverviewRowProps {
  /** Pays, zone géographique ou catégorie de l'actif. */
  countryOrCategory: string;
  /** Nom ou libellé principal de l'actif. */
  name: string;
  /** Symbole boursier / crypto utilisé pour le sparkline (repli sur `name`). */
  symbol?: string;
  /** Prix courant sous forme numérique ou déjà formatée. */
  price: number | string;
  /** Variation en pourcentage sur 24h. */
  changePercent: number;
  /** Volume d'échange sur 24h déjà formaté. */
  volume24h: string;
  /** Styles additionnels appliqués à la ligne. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composants de colonnes
 * ========================================================================== */

interface AssetColumnProps {
  title: string;
  subtitle: string;
}

/** Colonne 1 : identification de l'actif via `MarketTickerInfo`. */
const AssetColumn: React.FC<AssetColumnProps> = React.memo(
  ({ title, subtitle }) => (
    <View style={styles.colAsset}>
      <MarketTickerInfo
        title={title}
        subtitle={subtitle}
        emphasis="title"
      />
    </View>
  )
);
AssetColumn.displayName = 'AssetColumn';

interface TrendSparklineColumnProps {
  chartSymbol: string;
  themed: ResolvedMarketOverviewRowTheme;
}

/** Colonne 2 : mini-graphique de tendance (`TradingChart` en mode sparkline). */
const TrendSparklineColumn: React.FC<TrendSparklineColumnProps> = React.memo(
  ({ chartSymbol, themed }) => (
    <View style={styles.colTrendChart}>
      <TradingChart
        symbol={chartSymbol}
        themeMode={themed.effectiveThemeMode}
        chartType="area"
        activeTool="crosshair"
        disableZoom
        sparkline
        selectedRange="1M"
        lineColor={themed.sparklineLineColor}
        topColor={themed.sparklineTopColor}
        bottomColor={themed.sparklineBottomColor}
      />
    </View>
  )
);
TrendSparklineColumn.displayName = 'TrendSparklineColumn';

interface PriceColumnProps {
  formattedPrice: string;
  themed: ResolvedMarketOverviewRowTheme;
}

/** Colonne 3 : prix courant aligné à droite. */
const PriceColumn: React.FC<PriceColumnProps> = React.memo(
  ({ formattedPrice, themed }) => (
    <View style={styles.colPrice}>
      <Text
        style={[styles.priceText, themed.priceTextThemeStyle]}
        numberOfLines={1}
      >
        {formattedPrice}
      </Text>
    </View>
  )
);
PriceColumn.displayName = 'PriceColumn';

interface ChangeColumnProps {
  changePercent: number;
}

/** Colonne 4 : variation en pourcentage sur 24h (`FinancialValue`). */
const ChangeColumn: React.FC<ChangeColumnProps> = React.memo(
  ({ changePercent }) => (
    <View style={styles.colChange}>
      <FinancialValue
        value={changePercent}
        type="percent"
        showArrow
        size="md"
        style={styles.changeValue}
      />
    </View>
  )
);
ChangeColumn.displayName = 'ChangeColumn';

interface VolumeColumnProps {
  volume24h: string;
  themed: ResolvedMarketOverviewRowTheme;
}

/** Colonne 5 : volume d'échange sur 24h. */
const VolumeColumn: React.FC<VolumeColumnProps> = React.memo(
  ({ volume24h, themed }) => (
    <View style={styles.colVolume}>
      <Text
        style={[styles.volumeText, themed.volumeTextThemeStyle]}
        numberOfLines={1}
      >
        {volume24h}
      </Text>
    </View>
  )
);
VolumeColumn.displayName = 'VolumeColumn';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Ligne d'un tableau de synthèse de marché affichant l'actif, son
 * mini-graphique de tendance, son prix, sa variation 24h et son volume 24h.
 */
export const MarketOverviewRow: React.FC<MarketOverviewRowProps> = React.memo(
  ({
    countryOrCategory,
    name,
    symbol,
    price,
    changePercent,
    volume24h,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const isPositive = useMemo(() => {
      const numericChange = parseOverviewNumericChange(changePercent);
      return resolveOverviewIsPositive(numericChange);
    }, [changePercent]);

    const formattedPrice = useMemo(() => formatOverviewPrice(price), [price]);

    const themed = useMemo(
      () =>
        resolveMarketOverviewRowTheme({
          colors,
          primitives,
          isDark,
          isPositive,
        }),
      [colors, primitives, isDark, isPositive]
    );

    const chartSymbol = symbol ?? name;

    return (
      <View style={[styles.row, themed.rowThemeStyle, style]}>
        <AssetColumn title={countryOrCategory} subtitle={name} />
        <TrendSparklineColumn chartSymbol={chartSymbol} themed={themed} />
        <PriceColumn formattedPrice={formattedPrice} themed={themed} />
        <ChangeColumn changePercent={changePercent} />
        <VolumeColumn volume24h={volume24h} themed={themed} />
      </View>
    );
  }
);
MarketOverviewRow.displayName = 'MarketOverviewRow';

export default MarketOverviewRow;
