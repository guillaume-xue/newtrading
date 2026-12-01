// components/features/market/components/heatmap-tile.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour HeatmapTile
 * ========================================================================== */

export type HeatmapDirection = 'up' | 'down';
export type HeatmapBottomLayout = 'stacked' | 'split';

export interface ResolvedHeatmapTileThemeStyle {
  tileThemeStyle: ViewStyle;
  textColorStyle: TextStyle;
  stackedColThemeStyle: ViewStyle;
}

/** Détermine si la variation est positive (`true`) ou négative (`false`). */
export function resolveTileDirection(
  changePercent: number | string,
  direction?: HeatmapDirection
): boolean {
  if (direction !== undefined) {
    return direction === 'up';
  }
  if (typeof changePercent === 'number') {
    return Number.isFinite(changePercent) ? changePercent >= 0 : true;
  }
  return !String(changePercent).trim().startsWith('-');
}

/** Formate une variation en pourcentage (ex. `"+1,45%"`) si numérique. */
export function formatHeatmapPercent(
  changePercent: number | string,
  decimals: number
): string {
  if (typeof changePercent === 'number') {
    const safeValue = Number.isFinite(changePercent) ? changePercent : 0;
    const sign = safeValue >= 0 ? '+' : '';
    const formatted = safeValue.toLocaleString('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${sign}${formatted}%`;
  }
  return changePercent;
}

/** Formate un prix avec devise (ex. `"185,20$"`) si numérique. */
export function formatHeatmapPrice(
  price: number | string,
  decimals: number,
  currency: string
): string {
  if (typeof price === 'number') {
    const safePrice = Number.isFinite(price) ? price : 0;
    const formatted = safePrice.toLocaleString('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${formatted}${currency}`;
  }
  return price;
}

/**
 * Résout les styles dynamiques de la tuile de heatmap à partir des tokens
 * `colors` et `primitives` du thème actif.
 */
export function resolveHeatmapTileThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens,
  isUp: boolean
): ResolvedHeatmapTileThemeStyle {
  const backgroundColor = isUp
    ? colors['colors_tile_up-bg']
    : colors['colors_tile_down-bg'];
  const textColor = colors['colors_tile_text'];
  const tileRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 10;
  const tilePadding =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const stackGap =
    primitives['spacing & layout_padding & margin_space-1'] ?? 2;

  return {
    tileThemeStyle: {
      backgroundColor,
      borderRadius: tileRadius,
      padding: tilePadding,
    },
    textColorStyle: {
      color: textColor,
    },
    stackedColThemeStyle: {
      gap: stackGap,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const heatmapTileStyles = StyleSheet.create({
  tile: {
    width: '100%',
    minWidth: 0,
    justifyContent: 'space-between',
    overflow: 'hidden',
  } as ViewStyle,
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  } as ViewStyle,
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 4,
  } as ViewStyle,
  symbolText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  } as TextStyle,
  sectorText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    opacity: 0.9,
  } as TextStyle,
  stackedBottomCol: {
    alignItems: 'flex-start',
  } as ViewStyle,
  splitBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 4,
  } as ViewStyle,
  percentText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  priceText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '500',
    opacity: 0.95,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
