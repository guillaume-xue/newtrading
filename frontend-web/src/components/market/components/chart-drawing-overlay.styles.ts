// src/components/features/market/components/chart-drawing-overlay.styles.ts
import React from 'react';
import { FIBO_LEVELS } from '@/utils/chartPath';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de géométrie / style pour ChartDrawingOverlay
 * ========================================================================== */

export interface ScreenPoint {
  x: number;
  y: number;
}

export interface FiboLevelLine {
  level: number;
  y: number;
  isBoundary: boolean;
}

export interface FiboGeometry {
  minX: number;
  maxX: number;
  labelX: number;
  lines: FiboLevelLine[];
}

export interface DrawingPalette {
  primaryStroke: string;
  textColor: string;
  textMuted: string;
  fiboStroke: string;
  fiboDraftStroke: string;
  draftStroke: string;
  shapeFill: string;
  draftShapeFill: string;
  editorBg: string;
  editorShadow: string;
}

/** Résout la palette chromatique des tracés et de l'éditeur selon le thème. */
export function resolveDrawingPalette(
  colors: ThemeColors,
  isDark: boolean
): DrawingPalette {
  const primaryStroke = colors['colors_badge_primary-action-bg'];

  return {
    primaryStroke,
    textColor: colors['colors_text_primary'],
    textMuted: colors['colors_text_secondary'],
    fiboStroke: isDark ? '#A78BFA' : '#8B5CF6',
    fiboDraftStroke: isDark ? '#7C3AED' : '#C4B5FD',
    draftStroke: isDark ? '#93C5FD' : '#60A5FA',
    shapeFill: isDark
      ? 'rgba(59, 130, 246, 0.2)'
      : 'rgba(37, 99, 235, 0.12)',
    draftShapeFill: isDark
      ? 'rgba(147, 197, 253, 0.25)'
      : 'rgba(96, 165, 250, 0.2)',
    editorBg: colors['colors_bg_secondary'],
    editorShadow: isDark
      ? '0 4px 12px rgba(0, 0, 0, 0.5)'
      : '0 4px 12px rgba(0, 0, 0, 0.15)',
  };
}

/** Calcule les coordonnées horizontales et les niveaux de retracement Fibonacci. */
export function computeFiboGeometry(c1: ScreenPoint, c2: ScreenPoint): FiboGeometry {
  const height = c2.y - c1.y;
  const minX = Math.min(c1.x, c2.x);
  const maxX = Math.max(c1.x, c2.x);

  const lines: FiboLevelLine[] = FIBO_LEVELS.map((level) => ({
    level,
    y: c1.y + height * level,
    isBoundary: level === 0 || level === 1,
  }));

  return {
    minX,
    maxX,
    labelX: maxX + 4,
    lines,
  };
}

/** Style du conteneur principal de superposition au-dessus du canvas graphique. */
export function resolveOverlayContainerStyle(
  isDrawingActive: boolean
): React.CSSProperties {
  return {
    position: 'absolute',
    inset: 0,
    zIndex: 15,
    cursor: isDrawingActive ? 'crosshair' : 'default',
    pointerEvents: isDrawingActive ? 'all' : 'none',
  };
}

export const ANNOTATION_FONT_SIZE = 18;
export const ANNOTATION_FONT_WEIGHT = 600;
const INLINE_INPUT_PADDING_X = 10;
const INLINE_INPUT_PADDING_Y = 6;
const INLINE_INPUT_BORDER_WIDTH = 1.5;

/** Style du conteneur positionné de l'éditeur textuel flottant. */
export function resolveInlineEditorWrapperStyle(
  screenX: number,
  screenY: number
): React.CSSProperties {
  return {
    position: 'absolute',
    left: screenX - (INLINE_INPUT_PADDING_X + INLINE_INPUT_BORDER_WIDTH),
    top: screenY - (INLINE_INPUT_PADDING_Y + INLINE_INPUT_BORDER_WIDTH),
    zIndex: 40,
    pointerEvents: 'auto',
  };
}

/** Style de l'input HTML utilisé pour saisir une annotation textuelle. */
export function resolveInlineInputStyle(
  palette: DrawingPalette
): React.CSSProperties {
  return {
    backgroundColor: palette.editorBg,
    border: `${INLINE_INPUT_BORDER_WIDTH}px solid ${palette.primaryStroke}`,
    borderRadius: 4,
    padding: `${INLINE_INPUT_PADDING_Y}px ${INLINE_INPUT_PADDING_X}px`,
    fontSize: ANNOTATION_FONT_SIZE,
    fontWeight: ANNOTATION_FONT_WEIGHT,
    fontFamily: 'inherit',
    lineHeight: 1,
    color: palette.textColor,
    outline: 'none',
    boxShadow: palette.editorShadow,
    minWidth: 200,
  };
}

export const SVG_CANVAS_STYLE: React.CSSProperties = {
  display: 'block',
};

export const ANNOTATION_TEXT_STYLE: React.CSSProperties = {
  userSelect: 'none',
};
