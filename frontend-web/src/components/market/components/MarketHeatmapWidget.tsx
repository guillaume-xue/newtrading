// src/components/features/market/components/MarketHeatmapWidget.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { HeatmapTile, HeatmapBottomLayout } from './HeatmapTile';
import { ScreenerModel } from '@/lib/api/marketApi';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  HEATMAP_TILE_COUNT,
  formatHeatmapHoldingPrice,
  getHeatmapSectorLabel,
  marketHeatmapWidgetStyles as styles,
  resolveMarketHeatmapWidgetThemeStyle,
} from './market-heatmap-widget.styles';
import { useMarketHeatmapData } from './useMarketHeatmapData';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketHeatmapWidgetProps {
  /** Titre affiché en haut du widget. */
  title?: string;
  /** Callback déclenché au clic sur `"Voir tout >"`. */
  onViewAllPress?: () => void;
  /** Callback déclenché au clic sur une tuile d'actif avec son symbole. */
  onAssetPress?: (symbol: string) => void;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface HeatmapHoldingTileProps {
  item: ScreenerModel;
  bottomLayout: HeatmapBottomLayout;
  tileStyle: ViewStyle;
  onAssetPress?: (symbol: string) => void;
}

/** Tuile de heatmap connectée à un élément `ScreenerModel`. */
const HeatmapHoldingTile: React.FC<HeatmapHoldingTileProps> = React.memo(
  ({ item, bottomLayout, tileStyle, onAssetPress }) => {
    const changePercent = item.changePercent ?? 0;
    const isUp = changePercent >= 0;

    const handlePress = useCallback(() => {
      onAssetPress?.(item.symbol);
    }, [onAssetPress, item.symbol]);

    return (
      <HeatmapTile
        symbol={item.symbol}
        sector={getHeatmapSectorLabel(item.category)}
        changePercent={changePercent}
        price={formatHeatmapHoldingPrice(item.currentPrice)}
        direction={isUp ? 'up' : 'down'}
        bottomLayout={bottomLayout}
        onPress={handlePress}
        style={tileStyle}
      />
    );
  }
);
HeatmapHoldingTile.displayName = 'HeatmapHoldingTile';

interface HeatmapMosaicGridProps {
  holdings: readonly ScreenerModel[];
  onAssetPress?: (symbol: string) => void;
}

/** Grille mosaïque asymétrique à 6 tuiles pour les principales cotations. */
const HeatmapMosaicGrid: React.FC<HeatmapMosaicGridProps> = React.memo(
  ({ holdings, onAssetPress }) => (
    <View style={styles.gridContainer}>
      {/* Ligne supérieure : grande tuile à gauche + deux tuiles empilées à droite */}
      <View style={styles.topSection}>
        <HeatmapHoldingTile
          item={holdings[0]}
          bottomLayout="stacked"
          tileStyle={styles.largeTile}
          onAssetPress={onAssetPress}
        />

        <View style={styles.rightColumn}>
          <HeatmapHoldingTile
            item={holdings[1]}
            bottomLayout="stacked"
            tileStyle={styles.mediumTile}
            onAssetPress={onAssetPress}
          />
          <HeatmapHoldingTile
            item={holdings[2]}
            bottomLayout="stacked"
            tileStyle={styles.mediumTile}
            onAssetPress={onAssetPress}
          />
        </View>
      </View>

      {/* Ligne inférieure : deux tuiles partagées + une tuile compacte */}
      <View style={styles.bottomSection}>
        <HeatmapHoldingTile
          item={holdings[3]}
          bottomLayout="split"
          tileStyle={styles.bottomSplitTile}
          onAssetPress={onAssetPress}
        />
        <HeatmapHoldingTile
          item={holdings[4]}
          bottomLayout="split"
          tileStyle={styles.bottomSplitTile}
          onAssetPress={onAssetPress}
        />
        <HeatmapHoldingTile
          item={holdings[5]}
          bottomLayout="stacked"
          tileStyle={styles.bottomSmallTile}
          onAssetPress={onAssetPress}
        />
      </View>
    </View>
  )
);
HeatmapMosaicGrid.displayName = 'HeatmapMosaicGrid';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Widget carte de chaleur présentant les principales cotations de marché sous
 * forme de mosaïque interactive avec redirection vers la vue détaillée.
 */
export const MarketHeatmapWidget: React.FC<MarketHeatmapWidgetProps> =
  React.memo(
    ({
      title = 'Principales participations',
      onViewAllPress,
      onAssetPress,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const { holdings, loading } = useMarketHeatmapData();

      const themed = useMemo(
        () => resolveMarketHeatmapWidgetThemeStyle(colors, primitives),
        [colors, primitives]
      );

      const getViewAllStyle = useCallback(
        ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
          styles.viewAllBtn,
          pressed && styles.pressed,
        ],
        []
      );

      const renderBody = () => {
        if (loading && holdings.length === 0) {
          return (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="small"
                color={themed.loadingIndicatorColor}
              />
              <Text
                style={[styles.loadingText, themed.loadingTextThemeStyle]}
              >
                Chargement des cours...
              </Text>
            </View>
          );
        }

        if (holdings.length < HEATMAP_TILE_COUNT) {
          return (
            <View style={styles.loadingContainer}>
              <Text
                style={[styles.loadingText, themed.loadingTextThemeStyle]}
              >
                Données de marché en attente de synchronisation.
              </Text>
            </View>
          );
        }

        return (
          <HeatmapMosaicGrid
            holdings={holdings}
            onAssetPress={onAssetPress}
          />
        );
      };

      return (
        <View style={[styles.widgetCard, themed.widgetCardThemeStyle]}>
          <Text style={[styles.widgetTitle, themed.widgetTitleThemeStyle]}>
            {title}
          </Text>

          {renderBody()}

          <Pressable
            onPress={onViewAllPress}
            hitSlop={8}
            accessibilityRole="button"
            style={getViewAllStyle}
          >
            <Text style={[styles.viewAllText, themed.viewAllTextThemeStyle]}>
              Voir tout &gt;
            </Text>
          </Pressable>
        </View>
      );
    }
  );
MarketHeatmapWidget.displayName = 'MarketHeatmapWidget';

export default MarketHeatmapWidget;
