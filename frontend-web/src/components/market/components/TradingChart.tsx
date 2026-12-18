// src/components/market/components/TradingChart.tsx
'use client';

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Scissors } from 'lucide-react';
import {
  createChart,
  ColorType,
  IChartApi,
  IPriceLine,
  CandlestickData,
  CandlestickSeries,
  AreaSeries,
  LineStyle,
} from 'lightweight-charts';

import { QuoteModel } from '@/lib/api/marketApi';
import { ChartTool } from '@/components/market/components/ChartToolbar';
import { useChartDrawings } from '@/hooks/useChartDrawings';
import { ChartDrawingOverlay } from './ChartDrawingOverlay';
import { TimeRange } from '@/types/timeRange';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  TradingChartSeriesApi,
  applySeriesData,
  buildChartBaseOptions,
  resolveChartInteractionOptions,
  resolveTradingChartTheme,
  sanitizeChartSymbol,
  replayCutLineStyle,
  replayCutLineBarStyle,
  replayCutBadgeStyle,
  tradingChartStyles as styles,
} from './trading-chart.styles';
import { useTradingChartData } from '@/hooks/useTradingChartData';
import { formatUsdPrice } from '@/utils/marketFormatters';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface TradingChartPosition {
  id: string;
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  takeProfit?: number;
  stopLoss?: number;
}

export interface TradingChartProps {
  /** Symbole de l'actif affiché (ex. `"AAPL"`, `"BTC"`). */
  symbol: string;
  /** Surcharge explicite du thème graphique (`"dark"` ou `"light"`). */
  themeMode?: 'dark' | 'light';
  /** Type de série : chandeliers (`"candlestick"`) ou aire (`"area"`). */
  chartType?: 'candlestick' | 'area';
  /** Outil de dessin ou curseur actif. */
  activeTool?: ChartTool;
  /** Callback pour réinitialiser ou changer l'outil actif (ex. touche Échap). */
  onSelectTool?: (tool: ChartTool) => void;
  /** Désactive le zoom et le défilement du graphique. */
  disableZoom?: boolean;
  /** Plage temporelle visible sur l'axe des abscisses. */
  selectedRange?: TimeRange;
  /** Mode sparkline compact sans axes, grille ni streaming. */
  sparkline?: boolean;
  /** Couleur de ligne personnalisée en mode `"area"`. */
  lineColor?: string;
  /** Couleur supérieure du dégradé en mode `"area"`. */
  topColor?: string;
  /** Couleur inférieure du dégradé en mode `"area"`. */
  bottomColor?: string;
  /** Cotation externe optionnelle. */
  liveQuote?: QuoteModel | null;
  /** Positions ouvertes optionnelles affichées sur l'axe des prix. */
  positions?: TradingChartPosition[];
  /** Notifie si des annotations sont présentes sur le graphique. */
  onDrawingsChange?: (hasDrawings: boolean) => void;
  /** Notifie la mise à jour du prix courant (et du prix d'ouverture initial). */
  onPriceChange?: (price: number, basePrice?: number) => void;
  /** Active le mode Bar Replay (gel du streaming et troncature de l'historique). */
  isReplayMode?: boolean;
  /** Indique si l'utilisateur est en train de placer la ligne de coupe au survol. */
  isReplaySelecting?: boolean;
  /** Index courant de relecture (base 0). */
  replayIndex?: number;
  /** Callback appelé lorsque l'utilisateur déplace la ligne de coupe Replay. */
  onReplayIndexChange?: (index: number) => void;
  /** Callback appelé lorsque l'utilisateur clique pour valider la coupe Replay. */
  onReplayCutCommit?: (index: number) => void;
  /** Notifie le nombre total de bougies chargées dans l'historique. */
  onHistoryLoad?: (totalCandles: number) => void;
}

const DEFAULT_CHART_WIDTH = 900;
const DEFAULT_CHART_HEIGHT = 650;

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Composant graphique financier basé sur `lightweight-charts` supportant les
 * modes chandeliers et aire, le streaming temps réel, les plages temporelles,
 * les niveaux de positions et la superposition d'annotations (`ChartDrawingOverlay`).
 */
export const TradingChart: React.FC<TradingChartProps> = React.memo(
  ({
    symbol,
    themeMode,
    chartType = 'candlestick',
    activeTool = 'crosshair',
    onSelectTool,
    disableZoom = false,
    selectedRange = '1D',
    sparkline = false,
    lineColor,
    topColor,
    bottomColor,
    positions = [],
    onDrawingsChange,
    onPriceChange,
    isReplayMode = false,
    isReplaySelecting = false,
    replayIndex = 0,
    onReplayIndexChange,
    onReplayCutCommit,
    onHistoryLoad,
  }) => {
    const { theme } = useAppTheme();
    const { colors, isDark } = theme;

    const themed = useMemo(
      () =>
        resolveTradingChartTheme({
          colors,
          isDark,
          themeMode,
          lineColor,
          topColor,
          bottomColor,
        }),
      [colors, isDark, themeMode, lineColor, topColor, bottomColor]
    );

    const cleanSymbol = useMemo(() => sanitizeChartSymbol(symbol), [symbol]);

    const chartContainerRef = useRef<HTMLDivElement | null>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<TradingChartSeriesApi | null>(null);
    const candlesDataRef = useRef<CandlestickData[]>([]);
    const priceLinesRef = useRef<IPriceLine[]>([]);

    const [viewportTick, setViewportTick] = useState(0);
    const [isDraggingReplayCut, setIsDraggingReplayCut] = useState(false);

    const bumpViewport = useCallback(() => {
      setViewportTick((tick) => tick + 1);
    }, []);

    const isDrawingActive = activeTool !== 'crosshair';

    const {
      drawings,
      selectedDrawingId,
      isDraggingDrawing,
      currentScreenDraft,
      inlineEditor,
      livePencilPathRef,
      setInlineEditor,
      commitInlineText,
      getScreenCoordinates,
      startDragDrawing,
      startEditText,
      deleteSelectedDrawing,
      cancelActiveAction,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
    } = useChartDrawings({
      chartRef,
      seriesRef,
      symbol: cleanSymbol,
      activeTool,
      onDrawingsChange,
    });

    const interactionOptions = useMemo(
      () =>
        resolveChartInteractionOptions({
          isDrawingActive: isDrawingActive || isDraggingDrawing,
          hasInlineEditor: Boolean(inlineEditor),
          disableZoom,
          sparkline,
        }),
      [isDrawingActive, isDraggingDrawing, inlineEditor, disableZoom, sparkline]
    );

    const themedRef = useRef(themed);
    themedRef.current = themed;
    const colorsRef = useRef(colors);
    colorsRef.current = colors;
    const interactionOptionsRef = useRef(interactionOptions);
    interactionOptionsRef.current = interactionOptions;
    const bumpViewportRef = useRef(bumpViewport);
    bumpViewportRef.current = bumpViewport;

    useEffect(() => {
      const container = chartContainerRef.current;
      if (!container) return;

      const currentThemed = themedRef.current;
      const currentColors = colorsRef.current;

      const chart = createChart(
        container,
        buildChartBaseOptions({
          width: container.clientWidth || DEFAULT_CHART_WIDTH,
          height: container.clientHeight || DEFAULT_CHART_HEIGHT,
          chartBg: currentThemed.chartBg,
          textColor: currentThemed.textColor,
          gridColor: currentThemed.gridColor,
          borderColor: currentThemed.borderColor,
          sparkline,
          interactionOptions: interactionOptionsRef.current,
        })
      );

      const series: TradingChartSeriesApi =
        chartType === 'area'
          ? chart.addSeries(AreaSeries, {
              lineColor: currentThemed.resolvedLineColor,
              topColor: currentThemed.resolvedTopColor,
              bottomColor: currentThemed.resolvedBottomColor,
              lineWidth: 2,
              priceLineVisible: !sparkline,
              lastValueVisible: !sparkline,
            })
          : chart.addSeries(CandlestickSeries, {
              upColor: currentColors['colors_button_buy'],
              downColor: currentColors['colors_button_sell'],
              borderUpColor: currentColors['colors_button_buy'],
              borderDownColor: currentColors['colors_button_sell'],
              wickUpColor: currentColors['colors_button_buy'],
              wickDownColor: currentColors['colors_button_sell'],
              priceLineVisible: !sparkline,
              lastValueVisible: !sparkline,
            });

      chartRef.current = chart;
      seriesRef.current = series;
      priceLinesRef.current = [];

      if (candlesDataRef.current.length > 0) {
        applySeriesData(series, candlesDataRef.current, chartType);
      }
      bumpViewportRef.current();

      const handleVisibleRangeChange = () => bumpViewportRef.current();
      chart.timeScale().subscribeVisibleLogicalRangeChange(handleVisibleRangeChange);

      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || !chartRef.current) return;
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          chartRef.current.applyOptions({ width, height });
          bumpViewportRef.current();
        }
      });

      resizeObserver.observe(container);

      return () => {
        chart.timeScale().unsubscribeVisibleLogicalRangeChange(handleVisibleRangeChange);
        resizeObserver.disconnect();
        priceLinesRef.current = [];
        chart.remove();
        chartRef.current = null;
        seriesRef.current = null;
      };
    }, [chartType, sparkline]);

    // Met à jour les couleurs du graphique et de la série sans recréer l'instance
    useEffect(() => {
      const chart = chartRef.current;
      const series = seriesRef.current;
      if (!chart || !series) return;

      chart.applyOptions({
        layout: {
          background: {
            type: ColorType.Solid,
            color: themed.chartBg,
          },
          textColor: themed.textColor,
        },
        grid: {
          vertLines: { visible: !sparkline, color: themed.gridColor },
          horzLines: { visible: !sparkline, color: themed.gridColor },
        },
        timeScale: {
          borderColor: themed.borderColor,
        },
        rightPriceScale: {
          borderColor: themed.borderColor,
        },
      });

      if (chartType === 'area') {
        series.applyOptions({
          lineColor: themed.resolvedLineColor,
          topColor: themed.resolvedTopColor,
          bottomColor: themed.resolvedBottomColor,
        });
      } else {
        series.applyOptions({
          upColor: colors['colors_button_buy'],
          downColor: colors['colors_button_sell'],
          borderUpColor: colors['colors_button_buy'],
          borderDownColor: colors['colors_button_sell'],
          wickUpColor: colors['colors_button_buy'],
          wickDownColor: colors['colors_button_sell'],
        });
      }
    }, [themed, colors, chartType, sparkline]);

    // Synchronise les lignes de prix des positions ouvertes sur la série active
    useEffect(() => {
      const series = seriesRef.current;
      if (!series || sparkline) return;

      for (const line of priceLinesRef.current) {
        series.removePriceLine(line);
      }
      priceLinesRef.current = [];

      const matchingPositions = positions.filter(
        (pos) => sanitizeChartSymbol(pos.symbol) === cleanSymbol
      );

      for (const pos of matchingPositions) {
        if (Number.isFinite(pos.entryPrice) && pos.entryPrice > 0) {
          const entryLine = series.createPriceLine({
            price: pos.entryPrice,
            color:
              pos.direction === 'BUY'
                ? colors['colors_button_buy']
                : colors['colors_button_sell'],
            lineWidth: 1,
            lineStyle: LineStyle.Dashed,
            axisLabelVisible: true,
            title: `${pos.direction} Entry · $${formatUsdPrice(pos.entryPrice)}`,
          });
          priceLinesRef.current.push(entryLine);
        }

        if (
          typeof pos.takeProfit === 'number' &&
          Number.isFinite(pos.takeProfit) &&
          pos.takeProfit > 0
        ) {
          const tpLine = series.createPriceLine({
            price: pos.takeProfit,
            color: colors['colors_button_buy'],
            lineWidth: 1,
            lineStyle: LineStyle.Dotted,
            axisLabelVisible: true,
            title: `TP · $${formatUsdPrice(pos.takeProfit)}`,
          });
          priceLinesRef.current.push(tpLine);
        }

        if (
          typeof pos.stopLoss === 'number' &&
          Number.isFinite(pos.stopLoss) &&
          pos.stopLoss > 0
        ) {
          const slLine = series.createPriceLine({
            price: pos.stopLoss,
            color: colors['colors_button_sell'],
            lineWidth: 1,
            lineStyle: LineStyle.Dotted,
            axisLabelVisible: true,
            title: `SL · $${formatUsdPrice(pos.stopLoss)}`,
          });
          priceLinesRef.current.push(slLine);
        }
      }

      return () => {
        const currentSeries = seriesRef.current;
        if (!currentSeries) return;
        for (const line of priceLinesRef.current) {
          currentSeries.removePriceLine(line);
        }
        priceLinesRef.current = [];
      };
    }, [positions, cleanSymbol, sparkline, colors, chartType, themed]);

    useEffect(() => {
      if (!chartRef.current) return;
      chartRef.current.applyOptions(interactionOptions);
    }, [interactionOptions]);

    const { loading } = useTradingChartData({
      cleanSymbol,
      chartType,
      selectedRange,
      sparkline,
      chartRef,
      seriesRef,
      candlesDataRef,
      onPriceChange,
      onViewportUpdate: bumpViewport,
      isReplayMode,
      isReplaySelecting,
      replayIndex,
      replayPastelUpColor: themed.replayPastelUpColor,
      replayPastelDownColor: themed.replayPastelDownColor,
      onHistoryLoad,
    });

    const replayCutX = useMemo(() => {
      if (!isReplayMode || !isReplaySelecting || sparkline || loading) return null;
      const chart = chartRef.current;
      const candles = candlesDataRef.current;
      if (!chart || candles.length === 0) return null;

      const clampedIndex = Math.max(0, Math.min(candles.length - 1, replayIndex));
      const cutCandle = candles[clampedIndex];
      const coord = chart.timeScale().timeToCoordinate(cutCandle.time);
      return coord !== null && Number.isFinite(coord) ? coord : null;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isReplayMode, isReplaySelecting, replayIndex, viewportTick, loading, sparkline]);

    useEffect(() => {
      if (!isReplayMode || !isReplaySelecting || sparkline || loading) return;
      const container = chartContainerRef.current;
      if (!container) return;

      const resolveIndexFromClientX = (clientX: number): number | null => {
        const chart = chartRef.current;
        const candles = candlesDataRef.current;
        if (!chart || candles.length === 0) return null;
        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left;
        const logical = chart.timeScale().coordinateToLogical(x);
        if (logical === null || logical === undefined || !Number.isFinite(logical)) {
          return null;
        }
        return Math.max(0, Math.min(candles.length - 1, Math.round(logical)));
      };

      const handleMouseMove = (e: MouseEvent) => {
        const nextIndex = resolveIndexFromClientX(e.clientX);
        if (nextIndex !== null) {
          onReplayIndexChange?.(nextIndex);
        }
      };

      const handleMouseDown = (e: MouseEvent) => {
        if (e.button !== 0) return;
        const nextIndex = resolveIndexFromClientX(e.clientX);
        if (nextIndex !== null) {
          e.preventDefault();
          e.stopPropagation();
          onReplayCutCommit?.(nextIndex);
        }
      };

      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mousedown', handleMouseDown, { capture: true });
      return () => {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mousedown', handleMouseDown, { capture: true });
      };
    }, [
      isReplayMode,
      isReplaySelecting,
      sparkline,
      loading,
      onReplayIndexChange,
      onReplayCutCommit,
    ]);

    useEffect(() => {
      if (!isDraggingReplayCut) return;

      const handleMouseMove = (e: MouseEvent) => {
        const container = chartContainerRef.current;
        const chart = chartRef.current;
        const candles = candlesDataRef.current;
        if (!container || !chart || candles.length === 0) return;

        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const logical = chart.timeScale().coordinateToLogical(x);
        if (logical !== null && logical !== undefined && Number.isFinite(logical)) {
          const nextIndex = Math.max(
            0,
            Math.min(candles.length - 1, Math.round(logical))
          );
          onReplayIndexChange?.(nextIndex);
        }
      };

      const handleMouseUp = () => {
        setIsDraggingReplayCut(false);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }, [isDraggingReplayCut, onReplayIndexChange]);

    const handleInlineTextChange = useCallback(
      (text: string) => {
        setInlineEditor((prev) => (prev ? { ...prev, text } : null));
      },
      [setInlineEditor]
    );

    const handleCancelInlineText = useCallback(() => {
      setInlineEditor(null);
    }, [setInlineEditor]);

    // Raccourcis clavier standards : Échap (annuler / crosshair) et Suppr/Backspace (supprimer)
    useEffect(() => {
      if (sparkline) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement | null;
        const isEditableTarget =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable);

        if (e.key === 'Escape') {
          const handled = cancelActiveAction();
          if (!handled && activeTool !== 'crosshair') {
            onSelectTool?.('crosshair');
          }
          return;
        }

        if ((e.key === 'Delete' || e.key === 'Backspace') && !isEditableTarget) {
          if (deleteSelectedDrawing()) {
            e.preventDefault();
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
      sparkline,
      activeTool,
      onSelectTool,
      cancelActiveAction,
      deleteSelectedDrawing,
    ]);

    return (
      <View style={[styles.container, themed.containerThemeStyle]}>
        {loading ? (
          <View style={[styles.overlay, themed.overlayThemeStyle]}>
            <ActivityIndicator
              size="large"
              color={themed.loadingIndicatorColor}
            />
          </View>
        ) : null}

        <div
          ref={chartContainerRef}
          style={themed.canvasContainerStyle}
        />

        {replayCutX !== null ? (
          <div
            onMouseDown={(e) => {
              if (e.button !== 0) return;
              if (isReplaySelecting) {
                e.preventDefault();
                e.stopPropagation();
                onReplayCutCommit?.(replayIndex);
                return;
              }
              if (!onReplayIndexChange) return;
              e.preventDefault();
              e.stopPropagation();
              setIsDraggingReplayCut(true);
            }}
            style={{
              ...replayCutLineStyle,
              left: replayCutX,
              cursor: onReplayIndexChange ? 'ew-resize' : 'default',
              pointerEvents: onReplayIndexChange ? 'auto' : 'none',
            }}
          >
            <div
              style={{
                ...replayCutLineBarStyle,
                backgroundColor: themed.replayCutLineColor,
              }}
            />
            <div
              style={{
                ...replayCutBadgeStyle,
                backgroundColor: themed.replayCutLineColor,
              }}
            >
              <Scissors size={13} strokeWidth={2.2} />
            </div>
          </div>
        ) : null}

        <ChartDrawingOverlay
          viewportTick={viewportTick}
          isDrawingActive={isDrawingActive}
          isDraggingDrawing={isDraggingDrawing}
          selectedDrawingId={selectedDrawingId}
          drawings={drawings}
          currentScreenDraft={currentScreenDraft}
          inlineEditor={inlineEditor}
          livePencilPathRef={livePencilPathRef}
          getScreenCoordinates={getScreenCoordinates}
          onStartDragDrawing={startDragDrawing}
          onStartEditText={startEditText}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onInlineTextChange={handleInlineTextChange}
          onCommitInlineText={commitInlineText}
          onCancelInlineText={handleCancelInlineText}
        />
      </View>
    );
  }
);
TradingChart.displayName = 'TradingChart';

export default TradingChart;
