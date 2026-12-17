// src/components/features/market/components/chart-toolbar.styles.ts
import React from 'react';
import {
  Platform,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import plusIcon from '@/assets/icons/fi-rr-plus.svg';
import pencilIcon from '@/assets/icons/fi-rr-pencil.svg';
import textIcon from '@/assets/icons/text-1.svg';
import polygonIcon from '@/assets/icons/draw-polygon 2.svg';
import fibonaciLineIcon from '@/assets/icons/fibonaci.svg';
import lineIcon from '@/assets/icons/line.svg';

import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes d'outils & Helpers de style pour ChartToolbar
 * ========================================================================== */

export type ChartTool =
  | 'crosshair'
  | 'line'
  | 'trendline'
  | 'text'
  | 'shape'
  | 'fibo';

export interface ChartToolDefinition {
  id: ChartTool;
  icon: typeof plusIcon;
  label: string;
}

export interface ToolbarBounds {
  width: number;
  height: number;
}

export interface ToolbarPoint {
  x: number;
  y: number;
}

export interface ResolvedChartToolbarTheme {
  containerThemeStyle: ViewStyle;
  dragDotColor: string;
  activeButtonBg: string;
  toolButtonRadius: number;
  iconCssStyle: React.CSSProperties;
}

export const CHART_TOOLS: readonly ChartToolDefinition[] = [
  { id: 'crosshair', icon: plusIcon, label: 'Curseur' },
  { id: 'line', icon: lineIcon, label: 'Ligne' },
  { id: 'trendline', icon: pencilIcon, label: 'Tracé' },
  { id: 'text', icon: textIcon, label: 'Texte' },
  { id: 'shape', icon: polygonIcon, label: 'Motif XABCD' },
  { id: 'fibo', icon: fibonaciLineIcon, label: 'Fibonacci' },
] as const;

export const DEFAULT_TOOLBAR_POSITION: ToolbarPoint = { x: 12, y: 16 };
export const DEFAULT_TOOLBAR_SIZE: ToolbarBounds = { width: 42, height: 260 };
export const DRAG_ACTIVATION_THRESHOLD_PX = 2;

/** Contraint une position de barre d'outils à l'intérieur des bornes fournies. */
export function clampToolbarPosition(
  rawX: number,
  rawY: number,
  toolbarSize: ToolbarBounds,
  bounds?: ToolbarBounds
): ToolbarPoint {
  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    return { x: rawX, y: rawY };
  }

  const maxX = Math.max(0, bounds.width - toolbarSize.width);
  const maxY = Math.max(0, bounds.height - toolbarSize.height);

  return {
    x: Math.min(Math.max(0, rawX), maxX),
    y: Math.min(Math.max(0, rawY), maxY),
  };
}

/** Convertit un filtre CSS en `React.CSSProperties` pour `next/image`. */
export function toToolbarImageStyle(filter: string): React.CSSProperties {
  return { filter } as React.CSSProperties;
}

/** Résout les styles et couleurs thématiques de `ChartToolbar`. */
export function resolveChartToolbarTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens,
  isDark: boolean
): ResolvedChartToolbarTheme {
  const iconFilter = isDark
    ? 'brightness(0) invert(1) opacity(0.85)'
    : 'brightness(0) opacity(0.75)';

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_divider_text'],
      borderRadius: primitives['spacing & layout_border radius_radius-md'] ?? 8,
      borderWidth: primitives['border width_border-thin'] ?? 1,
    },
    dragDotColor: colors['colors_text_secondary'],
    activeButtonBg: colors['colors_bg_primary'],
    toolButtonRadius: primitives['spacing & layout_border radius_radius-sm'] ?? 6,
    iconCssStyle: toToolbarImageStyle(iconFilter),
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const toolbarShadowStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  } as ViewStyle,
  default: {
    elevation: 4,
  },
}) as ViewStyle;

export const chartToolbarStyles = StyleSheet.create({
  draggableContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 50,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 4,
    ...toolbarShadowStyle,
  } as ViewStyle,
  dragHandle: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 4,
    marginBottom: 2,
  } as ViewStyle,
  dragDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  } as ViewStyle,
  toolBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
});
