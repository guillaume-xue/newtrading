// src/components/portfolio/components/PortfolioEquityChart.tsx
'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleProp, ViewStyle } from 'react-native';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  AreaSeries,
} from 'lightweight-charts';

import { EquityPoint } from '@/lib/api/tradeApi';
import { PortfolioPerformanceBadge } from '@/components/portfolio/components/PortfolioPerformanceBadge';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  DEFAULT_EQUITY_CHART_HEIGHT,
  DEFAULT_EQUITY_CHART_WIDTH,
  ResolvedPortfolioEquityChartTheme,
  buildEquityChartOptions,
  formatPortfolioTotalValue,
  normalizeEquityPoints,
  portfolioEquityChartStyles as styles,
  resolvePortfolioEquityChartTheme,
} from './portfolio-equity-chart.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PortfolioEquityChartProps {
  /** Valorisation totale actuelle du portefeuille en USD. */
  totalValue: number;
  /** Gain ou perte latente/totale absolue en USD. */
  totalPnL: number;
  /** Variation relative globale en pourcentage. */
  totalPnLPercent: number;
  /** Série chronologique des points d'équité du portefeuille. */
  equityData?: EquityPoint[];
  /** Hauteur minimale du conteneur graphique en pixels (par défaut `360`). */
  height?: number;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface PortfolioEquityHeaderProps {
  formattedTotalValue: string;
  totalPnL: number;
  totalPnLPercent: number;
  themed: ResolvedPortfolioEquityChartTheme;
}

/** En-tête affichant le libellé, la valeur totale et le badge de performance. */
const PortfolioEquityHeader: React.FC<PortfolioEquityHeaderProps> = React.memo(
  ({ formattedTotalValue, totalPnL, totalPnLPercent, themed }) => (
    <View style={styles.equityHeader}>
      <Text
        style={[styles.equityLabel, themed.equityLabelThemeStyle]}
        numberOfLines={1}
      >
        VALEUR TOTALE DU PORTEFEUILLE
      </Text>
      <View style={styles.equityValueRow}>
        <Text
          style={[styles.equityValueText, themed.equityValueThemeStyle]}
          numberOfLines={1}
        >
          {formattedTotalValue}
        </Text>
        <PortfolioPerformanceBadge
          amount={totalPnL}
          percentage={totalPnLPercent}
          period="GLOBAL"
        />
      </View>
    </View>
  )
);
PortfolioEquityHeader.displayName = 'PortfolioEquityHeader';

interface PortfolioEquityCanvasProps {
  chartContainerRef: React.RefObject<HTMLDivElement | null>;
  wrapperStyle: StyleProp<ViewStyle>;
  canvasStyle: React.CSSProperties;
}

/** Conteneur dimensionné recevant l'instance `lightweight-charts`. */
const PortfolioEquityCanvas: React.FC<PortfolioEquityCanvasProps> =
  React.memo(({ chartContainerRef, wrapperStyle, canvasStyle }) => (
    <View style={[styles.chartWrapper, wrapperStyle]}>
      <div ref={chartContainerRef} style={canvasStyle} />
    </View>
  ));
PortfolioEquityCanvas.displayName = 'PortfolioEquityCanvas';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Graphique d'évolution de la valeur du portefeuille (`AreaSeries`) accompagné
 * du montant total et d'un `PortfolioPerformanceBadge` global.
 */
export const PortfolioEquityChart: React.FC<PortfolioEquityChartProps> =
  React.memo(
    ({
      totalValue,
      totalPnL,
      totalPnLPercent,
      equityData = [],
      height = DEFAULT_EQUITY_CHART_HEIGHT,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives, isDark } = theme;

      const chartContainerRef = useRef<HTMLDivElement | null>(null);
      const chartRef = useRef<IChartApi | null>(null);
      const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

      const themed = useMemo(
        () =>
          resolvePortfolioEquityChartTheme({
            colors,
            primitives,
            isDark,
            totalPnL,
            height,
          }),
        [colors, primitives, isDark, totalPnL, height]
      );

      const formattedTotalValue = useMemo(
        () => formatPortfolioTotalValue(totalValue),
        [totalValue]
      );

      const cleanSeriesData = useMemo(
        () => normalizeEquityPoints(equityData),
        [equityData]
      );

      useEffect(() => {
        const container = chartContainerRef.current;
        if (!container) return;

        const chart = createChart(
          container,
          buildEquityChartOptions({
            width: container.clientWidth || DEFAULT_EQUITY_CHART_WIDTH,
            height: container.clientHeight || height,
            chartBg: themed.chartBg,
            textColor: themed.textColor,
            gridColor: themed.gridColor,
            borderColor: themed.borderColor,
          })
        );

        const series = chart.addSeries(AreaSeries, {
          lineColor: themed.lineColor,
          topColor: themed.topColor,
          bottomColor: themed.bottomColor,
          lineWidth: 2,
        });

        chartRef.current = chart;
        seriesRef.current = series;

        if (cleanSeriesData.length > 0) {
          series.setData(cleanSeriesData);
          chart.timeScale().fitContent();
        }

        const resizeObserver = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry || !chartRef.current) return;
          const { width, height: observedHeight } = entry.contentRect;
          if (width > 0 && observedHeight > 0) {
            chartRef.current.applyOptions({
              width,
              height: observedHeight as unknown as number,
            });
          } else if (width > 0) {
            chartRef.current.applyOptions({ width });
          }
        });

        resizeObserver.observe(container);

        return () => {
          resizeObserver.disconnect();
          chart.remove();
          chartRef.current = null;
          seriesRef.current = null;
        };
      }, [cleanSeriesData, themed, height]);

      return (
        <View style={styles.container}>
          <PortfolioEquityHeader
            formattedTotalValue={formattedTotalValue}
            totalPnL={totalPnL}
            totalPnLPercent={totalPnLPercent}
            themed={themed}
          />

          <PortfolioEquityCanvas
            chartContainerRef={chartContainerRef}
            wrapperStyle={themed.chartWrapperThemeStyle}
            canvasStyle={themed.canvasContainerStyle}
          />
        </View>
      );
    }
  );
PortfolioEquityChart.displayName = 'PortfolioEquityChart';

export default PortfolioEquityChart;
