// src/components/features/market/components/market-heatmap-widget.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { ScreenerModel } from '@/lib/api/marketApi';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Constantes & Helpers de formatage / style pour MarketHeatmapWidget
 * ========================================================================== */

export const HEATMAP_TILE_COUNT = 6;
export const HEATMAP_REFRESH_INTERVAL_MS = 30000;

export interface ResolvedMarketHeatmapWidgetThemeStyle {
  widgetCardThemeStyle: ViewStyle;
  widgetTitleThemeStyle: TextStyle;
  loadingIndicatorColor: string;
  loadingTextThemeStyle: TextStyle;
  viewAllTextThemeStyle: TextStyle;
}

/** Sélectionne jusqu'à 6 actifs prioritaires avec cotation positive si disponible. */
export function selectHeatmapHoldings(
  data: readonly ScreenerModel[]
): ScreenerModel[] {
  const validItems = data.filter((item) => Number(item.currentPrice) > 0);
  const source =
    validItems.length >= HEATMAP_TILE_COUNT ? validItems : [...data];
  return source.slice(0, HEATMAP_TILE_COUNT);
}

/** Formate un prix numérique en chaîne française (`185,20 $`) ou retourne `""`. */
export function formatHeatmapHoldingPrice(price?: number): string {
  const numeric = Number(price);
  if (!price || Number.isNaN(numeric) || !Number.isFinite(numeric)) {
    return '';
  }
  return `${numeric.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/** Traduit la catégorie brute du screener en libellé court de secteur. */
export function getHeatmapSectorLabel(category?: string): string {
  if (!category) return 'Marché';
  switch (category.trim().toUpperCase()) {
    case 'ACTIONS':
      return 'Action';
    case 'INDICES':
      return 'Indice';
    case 'CRYPTO':
      return 'Crypto';
    default:
      return category;
  }
}

/**
 * Résout les styles dynamiques du widget heatmap à partir des tokens `colors`
 * et `primitives` du thème actif.
 */
export function resolveMarketHeatmapWidgetThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedMarketHeatmapWidgetThemeStyle {
  const cardRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const cardPadding =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const cardGap =
    primitives['spacing & layout_padding & margin_space-3'] ?? 12;
  const labelFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const labelLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    widgetCardThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_button_outline-border'],
      borderRadius: cardRadius,
      borderWidth: thinBorderWidth,
      padding: cardPadding,
      gap: cardGap,
    },
    widgetTitleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: labelFontSize,
      lineHeight: labelLineHeight,
    },
    loadingIndicatorColor: colors['colors_badge_primary-action-bg'],
    loadingTextThemeStyle: {
      color: colors['colors_text_secondary'],
    },
    viewAllTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: labelFontSize,
      lineHeight: labelLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const marketHeatmapWidgetStyles = StyleSheet.create({
  widgetCard: {
    width: '100%',
    height: '100%',
    minWidth: 0,
    justifyContent: 'space-between',
    overflow: 'hidden',
  } as ViewStyle,
  widgetTitle: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  loadingText: {
    fontSize: 12,
  } as TextStyle,
  gridContainer: {
    flex: 1,
    gap: 8,
    width: '100%',
    minHeight: 0,
  } as ViewStyle,
  topSection: {
    flex: 3,
    flexDirection: 'row',
    gap: 8,
    minHeight: 0,
  } as ViewStyle,
  largeTile: {
    flex: 1,
    width: 'auto',
    height: '100%',
  } as ViewStyle,
  rightColumn: {
    flex: 1,
    gap: 8,
    height: '100%',
    minHeight: 0,
  } as ViewStyle,
  mediumTile: {
    flex: 1,
    width: 'auto',
    height: '100%',
  } as ViewStyle,
  bottomSection: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 0,
  } as ViewStyle,
  bottomSplitTile: {
    flex: 1.35,
    width: 'auto',
    height: '100%',
  } as ViewStyle,
  bottomSmallTile: {
    flex: 0.8,
    width: 'auto',
    height: '100%',
  } as ViewStyle,
  viewAllBtn: {
    alignSelf: 'flex-start',
  } as ViewStyle,
  viewAllText: {
    fontWeight: '700',
  } as TextStyle,
  pressed: {
    opacity: 0.7,
  } as ViewStyle,
});
