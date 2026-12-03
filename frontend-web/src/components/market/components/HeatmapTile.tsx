// components/features/market/components/HeatmapTile.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import {
  Pressable,
  View,
  Text,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  HeatmapBottomLayout,
  HeatmapDirection,
  formatHeatmapPercent,
  formatHeatmapPrice,
  heatmapTileStyles as styles,
  resolveHeatmapTileThemeStyle,
  resolveTileDirection,
} from './heatmap-tile.styles';

export type {
  HeatmapDirection,
  HeatmapBottomLayout,
} from './heatmap-tile.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface HeatmapTileProps {
  /** Symbole de l'actif affiché en haut à gauche (ex. `"AAPL"`). */
  symbol: string;
  /** Secteur ou catégorie affiché en haut à droite. */
  sector?: string;
  /** Variation en pourcentage (nombre ou libellé déjà formaté). */
  changePercent: number | string;
  /** Prix courant de l'actif (nombre ou libellé déjà formaté). */
  price: number | string;
  /** Force la direction haussière ou baissière si fournie. */
  direction?: HeatmapDirection;
  /** Disposition des infos en bas de tuile (`"stacked"` ou `"split"`). */
  bottomLayout?: HeatmapBottomLayout;
  /** Symbole de devise utilisé pour formater un prix numérique. */
  currency?: string;
  /** Nombre de décimales pour les valeurs numériques. */
  decimals?: number;
  /** Callback déclenché lors d'un clic sur la tuile. */
  onPress?: () => void;
  /** Styles additionnels sur le conteneur de la tuile. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface HeatmapTileFooterProps {
  bottomLayout: HeatmapBottomLayout;
  formattedPercent: string;
  formattedPrice: string;
  textColorStyle: TextStyle;
  stackedColThemeStyle: ViewStyle;
}

/** Rend la variation et le prix selon la disposition (`stacked` ou `split`). */
const HeatmapTileFooter: React.FC<HeatmapTileFooterProps> = React.memo(
  ({
    bottomLayout,
    formattedPercent,
    formattedPrice,
    textColorStyle,
    stackedColThemeStyle,
  }) => {
    const hasPrice = Boolean(formattedPrice);

    if (bottomLayout === 'split') {
      return (
        <View style={styles.splitBottomRow}>
          <Text
            style={[styles.percentText, textColorStyle]}
            numberOfLines={1}
          >
            {formattedPercent}
          </Text>
          {hasPrice ? (
            <Text
              style={[styles.priceText, textColorStyle]}
              numberOfLines={1}
            >
              {formattedPrice}
            </Text>
          ) : null}
        </View>
      );
    }

    return (
      <View style={[styles.stackedBottomCol, stackedColThemeStyle]}>
        <Text
          style={[styles.percentText, textColorStyle]}
          numberOfLines={1}
        >
          {formattedPercent}
        </Text>
        {hasPrice ? (
          <Text
            style={[styles.priceText, textColorStyle]}
            numberOfLines={1}
          >
            {formattedPrice}
          </Text>
        ) : null}
      </View>
    );
  }
);
HeatmapTileFooter.displayName = 'HeatmapTileFooter';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Tuile colorée représentant un actif dans une carte de chaleur (`Heatmap`),
 * affichant le symbole, le secteur, la variation et le prix courant.
 */
export const HeatmapTile: React.FC<HeatmapTileProps> = React.memo(
  ({
    symbol,
    sector = 'Tech',
    changePercent,
    price,
    direction,
    bottomLayout = 'stacked',
    currency = '$',
    decimals = 2,
    onPress,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const isUp = useMemo(
      () => resolveTileDirection(changePercent, direction),
      [direction, changePercent]
    );

    const formattedPercent = useMemo(
      () => formatHeatmapPercent(changePercent, decimals),
      [changePercent, decimals]
    );

    const formattedPrice = useMemo(
      () => formatHeatmapPrice(price, decimals, currency),
      [price, decimals, currency]
    );

    const themed = useMemo(
      () => resolveHeatmapTileThemeStyle(colors, primitives, isUp),
      [colors, primitives, isUp]
    );

    const getPressableStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
        styles.tile,
        themed.tileThemeStyle,
        pressed && styles.pressed,
        style,
      ],
      [themed.tileThemeStyle, style]
    );

    return (
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
        accessibilityLabel={`${symbol} ${formattedPercent}`}
        style={getPressableStyle}
      >
        <View style={styles.headerRow}>
          <Text
            style={[styles.symbolText, themed.textColorStyle]}
            numberOfLines={1}
          >
            {symbol}
          </Text>
          {sector ? (
            <Text
              style={[styles.sectorText, themed.textColorStyle]}
              numberOfLines={1}
            >
              {sector}
            </Text>
          ) : null}
        </View>

        <HeatmapTileFooter
          bottomLayout={bottomLayout}
          formattedPercent={formattedPercent}
          formattedPrice={formattedPrice}
          textColorStyle={themed.textColorStyle}
          stackedColThemeStyle={themed.stackedColThemeStyle}
        />
      </Pressable>
    );
  }
);
HeatmapTile.displayName = 'HeatmapTile';

export default HeatmapTile;
