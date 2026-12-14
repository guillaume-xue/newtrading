// src/components/features/market/components/InteractiveMarketChart.tsx
'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import { TradingChart } from './TradingChart';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { TimeRange, TIME_RANGES } from '@/types/timeRange';
import ExpandIcon from '@/assets/icons/fi-rr-expand.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ChartDisplaySwitchMode,
  ResolvedInteractiveChartTheme,
  interactiveMarketChartStyles as styles,
  resolveInteractiveChartTheme,
} from './interactive-market-chart.styles';

export type { ChartDisplaySwitchMode } from './interactive-market-chart.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface InteractiveMarketChartProps {
  /** Symbole de l'actif affiché dans le graphique (ex. `"AAPL"`, `"DAX40"`). */
  symbol: string;
  /** Variation en pourcentage influençant la coloration haussière/baissière. */
  changePercent?: number | string;
  /** Plage temporelle initiale (`"1D"`, `"1W"`, `"1M"`, `"1Y"`, `"ALL"`, etc.). */
  defaultRange?: TimeRange;
  /** Désactive le zoom et le défilement sur `TradingChart`. */
  disableZoom?: boolean;
  /** Callback déclenché au clic sur le bouton plein écran. */
  onFullscreenPress?: () => void;
  /** Callback déclenché lorsque l'utilisateur sélectionne une plage temporelle. */
  onRangeChange?: (range: TimeRange) => void;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface TimeRangeChipButtonProps {
  range: TimeRange;
  isSelected: boolean;
  themed: ResolvedInteractiveChartTheme;
  onSelectRange: (range: TimeRange) => void;
}

/** Bouton de sélection rapide d'une plage temporelle. */
const TimeRangeChipButton: React.FC<TimeRangeChipButtonProps> = React.memo(
  ({ range, isSelected, themed, onSelectRange }) => {
    const handlePress = useCallback(() => {
      onSelectRange(range);
    }, [onSelectRange, range]);

    const buttonStyle: StyleProp<ViewStyle> = useMemo(
      () =>
        isSelected
          ? [styles.rangeBtn, themed.selectedRangeButtonStyle]
          : styles.rangeBtn,
      [isSelected, themed.selectedRangeButtonStyle]
    );

    const labelStyle = isSelected
      ? themed.selectedRangeLabelStyle
      : themed.unselectedRangeLabelStyle;

    return (
      <Button
        label={range}
        size="sm"
        variant={isSelected ? 'secondary' : 'ghost'}
        shape="rounded"
        onPress={handlePress}
        labelStyle={labelStyle}
        style={buttonStyle}
      />
    );
  }
);
TimeRangeChipButton.displayName = 'TimeRangeChipButton';

interface ChartBottomBarProps {
  selectedRange: TimeRange;
  chartMode: ChartDisplaySwitchMode;
  themed: ResolvedInteractiveChartTheme;
  onSelectRange: (range: TimeRange) => void;
  onChangeChartMode: (mode: ChartDisplaySwitchMode) => void;
  onFullscreenPress?: () => void;
}

/** Barre inférieure regroupant les plages temporelles, le switch de vue et le plein écran. */
const ChartBottomBar: React.FC<ChartBottomBarProps> = React.memo(
  ({
    selectedRange,
    chartMode,
    themed,
    onSelectRange,
    onChangeChartMode,
    onFullscreenPress,
  }) => {
    const getExpandButtonStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
        styles.expandBtn,
        themed.expandButtonThemeStyle,
        pressed && styles.pressed,
      ],
      [themed.expandButtonThemeStyle]
    );

    return (
      <View style={styles.bottomBar}>
        <View style={styles.rangeButtonsGroup}>
          {TIME_RANGES.map((range) => (
            <TimeRangeChipButton
              key={range}
              range={range}
              isSelected={selectedRange === range}
              themed={themed}
              onSelectRange={onSelectRange}
            />
          ))}
        </View>

        <View style={styles.displayControlsGroup}>
          <Switch value={chartMode} onChange={onChangeChartMode} />

          <Pressable
            onPress={onFullscreenPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Plein écran"
            style={getExpandButtonStyle}
          >
            <Image
              src={ExpandIcon}
              width={18}
              height={18}
              alt="Plein écran"
              style={themed.expandIconCssStyle}
            />
          </Pressable>
        </View>
      </View>
    );
  }
);
ChartBottomBar.displayName = 'ChartBottomBar';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Encapsule `TradingChart` avec une barre de contrôle inférieure permettant de
 * changer la plage temporelle, basculer entre vue bougies et vue aire et
 * passer en plein écran.
 */
export const InteractiveMarketChart: React.FC<InteractiveMarketChartProps> =
  React.memo(
    ({
      symbol,
      changePercent,
      defaultRange = 'ALL',
      disableZoom = false,
      onFullscreenPress,
      onRangeChange,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives, isDark } = theme;

      const [selectedRange, setSelectedRange] = useState<TimeRange>(defaultRange);
      const [chartMode, setChartMode] =
        useState<ChartDisplaySwitchMode>('right');

      useEffect(() => {
        setSelectedRange(defaultRange);
      }, [defaultRange]);

      const handleSelectRange = useCallback(
        (range: TimeRange) => {
          setSelectedRange(range);
          onRangeChange?.(range);
        },
        [onRangeChange]
      );

      const handleChangeChartMode = useCallback(
        (mode: ChartDisplaySwitchMode) => {
          setChartMode(mode);
        },
        []
      );

      const themed = useMemo(
        () =>
          resolveInteractiveChartTheme({
            colors,
            primitives,
            isDark,
            changePercent,
          }),
        [colors, primitives, isDark, changePercent]
      );

      const chartType = chartMode === 'left' ? 'candlestick' : 'area';

      return (
        <View style={styles.container}>
          <View style={styles.chartViewport}>
            <TradingChart
              symbol={symbol}
              chartType={chartType}
              selectedRange={selectedRange}
              themeMode={themed.effectiveThemeMode}
              disableZoom={disableZoom}
              lineColor={themed.lineColor}
              topColor={themed.topColor}
              bottomColor={themed.bottomColor}
            />
          </View>

          <ChartBottomBar
            selectedRange={selectedRange}
            chartMode={chartMode}
            themed={themed}
            onSelectRange={handleSelectRange}
            onChangeChartMode={handleChangeChartMode}
            onFullscreenPress={onFullscreenPress}
          />
        </View>
      );
    }
  );
InteractiveMarketChart.displayName = 'InteractiveMarketChart';

export default InteractiveMarketChart;
