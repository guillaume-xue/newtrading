// src/components/features/market/components/ChartDrawingOverlay.tsx
'use client';

import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import { MarketDrawing, BaseDrawingPoint } from '@/types/drawing';
import { ChartTool } from '@/components/market/components/ChartToolbar';
import { createSmoothSvgPath } from '@/utils/chartPath';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ANNOTATION_TEXT_STYLE,
  DrawingPalette,
  SVG_CANVAS_STYLE,
  ScreenPoint,
  computeFiboGeometry,
  resolveDrawingPalette,
  resolveInlineEditorWrapperStyle,
  resolveInlineInputStyle,
  resolveOverlayContainerStyle,
} from './chart-drawing-overlay.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface ChartDrawingDraft {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  type: ChartTool;
}

export interface InlineDrawingEditorState {
  screenX: number;
  screenY: number;
  marketPoint: BaseDrawingPoint;
  text: string;
}

export interface ChartDrawingOverlayProps {
  /** Active l'interception des événements souris pour tracer une annotation. */
  isDrawingActive: boolean;
  /** Liste des annotations déjà enregistrées sur le graphique. */
  drawings: MarketDrawing[];
  /** Brouillon en cours de tracé (`line`, `shape`, `fibo`). */
  currentScreenDraft: ChartDrawingDraft | null;
  /** État de l'éditeur textuel flottant lorsqu'une annotation texte est saisie. */
  inlineEditor: InlineDrawingEditorState | null;
  /** Référence SVG mise à jour en direct pendant un tracé à main levée. */
  livePencilPathRef: React.RefObject<SVGPathElement | null>;
  /** Convertit un point marché (`time`/`price`) en coordonnées écran (`x`/`y`). */
  getScreenCoordinates: (point: BaseDrawingPoint) => ScreenPoint | null;
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseMove: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseUp: (e: React.MouseEvent<HTMLDivElement>) => void;
  onInlineTextChange: (text: string) => void;
  onCommitInlineText: () => void;
  onCancelInlineText: () => void;
}

/* ============================================================================
 * Sous-composants SVG & Éditeur flottant
 * ========================================================================== */

interface FiboLevelsGroupProps {
  c1: ScreenPoint;
  c2: ScreenPoint;
  strokeColor: string;
}

/** Rend les lignes horizontales et étiquettes des niveaux de Fibonacci. */
const FiboLevelsGroup: React.FC<FiboLevelsGroupProps> = React.memo(
  ({ c1, c2, strokeColor }) => {
    const geometry = useMemo(() => computeFiboGeometry(c1, c2), [c1, c2]);

    return (
      <g>
        {geometry.lines.map((line) => (
          <g key={line.level}>
            <line
              x1={geometry.minX}
              y1={line.y}
              x2={geometry.maxX}
              y2={line.y}
              stroke={strokeColor}
              strokeWidth={1}
              strokeDasharray={line.isBoundary ? undefined : '3 3'}
            />
            <text
              x={geometry.labelX}
              y={line.y + 3}
              fill={strokeColor}
              fontSize={10}
            >
              {line.level}
            </text>
          </g>
        ))}
      </g>
    );
  }
);
FiboLevelsGroup.displayName = 'FiboLevelsGroup';

interface InlineTextEditorProps {
  editor: InlineDrawingEditorState;
  palette: DrawingPalette;
  onChange: (text: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}

/** Champ de saisie flottant positionné à l'endroit du clic pour créer une note texte. */
const InlineTextEditor: React.FC<InlineTextEditorProps> = React.memo(
  ({ editor, palette, onChange, onCommit, onCancel }) => {
    const inputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
      const rafId = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(rafId);
    }, [editor]);

    const wrapperStyle = useMemo(
      () => resolveInlineEditorWrapperStyle(editor.screenX, editor.screenY),
      [editor.screenX, editor.screenY]
    );

    const inputStyle = useMemo(
      () => resolveInlineInputStyle(palette),
      [palette]
    );

    const handleWrapperMouseDown = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
      },
      []
    );

    const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value);
      },
      [onChange]
    );

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onCommit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onCancel();
        }
      },
      [onCommit, onCancel]
    );

    return (
      <div style={wrapperStyle} onMouseDown={handleWrapperMouseDown}>
        <input
          ref={inputRef}
          type="text"
          value={editor.text}
          placeholder="Tapez le texte..."
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={onCommit}
          style={inputStyle}
        />
      </div>
    );
  }
);
InlineTextEditor.displayName = 'InlineTextEditor';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Calque interactif superposé à `TradingChart` permettant d'afficher et de
 * tracer des lignes, courbes de tendance, rectangles, niveaux de Fibonacci et
 * annotations textuelles.
 */
export const ChartDrawingOverlay: React.FC<ChartDrawingOverlayProps> =
  React.memo(
    ({
      isDrawingActive,
      drawings,
      currentScreenDraft,
      inlineEditor,
      livePencilPathRef,
      getScreenCoordinates,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onInlineTextChange,
      onCommitInlineText,
      onCancelInlineText,
    }) => {
      const { theme } = useAppTheme();
      const { colors, isDark } = theme;

      const palette = useMemo(
        () => resolveDrawingPalette(colors, isDark),
        [colors, isDark]
      );

      const overlayStyle = useMemo(
        () => resolveOverlayContainerStyle(isDrawingActive),
        [isDrawingActive]
      );

      const renderSavedDrawing = (drawing: MarketDrawing) => {
        switch (drawing.type) {
          case 'line': {
            const c1 = getScreenCoordinates(drawing.p1);
            const c2 = getScreenCoordinates(drawing.p2);
            if (!c1 || !c2) return null;
            return (
              <line
                key={drawing.id}
                x1={c1.x}
                y1={c1.y}
                x2={c2.x}
                y2={c2.y}
                stroke={palette.primaryStroke}
                strokeWidth={2}
              />
            );
          }

          case 'trendline': {
            const anchor = getScreenCoordinates(drawing.anchor);
            if (!anchor) return null;
            const screenPoints = drawing.offsets.map((pt) => ({
              x: anchor.x + pt.dx,
              y: anchor.y + pt.dy,
            }));
            return (
              <path
                key={drawing.id}
                d={createSmoothSvgPath(screenPoints)}
                fill="none"
                stroke={palette.fiboStroke}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }

          case 'shape': {
            const c1 = getScreenCoordinates(drawing.p1);
            const c2 = getScreenCoordinates(drawing.p2);
            if (!c1 || !c2) return null;
            return (
              <rect
                key={drawing.id}
                x={Math.min(c1.x, c2.x)}
                y={Math.min(c1.y, c2.y)}
                width={Math.abs(c2.x - c1.x)}
                height={Math.abs(c2.y - c1.y)}
                fill={palette.shapeFill}
                stroke={palette.primaryStroke}
                strokeWidth={1.5}
              />
            );
          }

          case 'text': {
            const point = getScreenCoordinates(drawing.point);
            if (!point) return null;
            return (
              <text
                key={drawing.id}
                x={point.x}
                y={point.y}
                fill={palette.textColor}
                fontSize={13}
                fontWeight="600"
                style={ANNOTATION_TEXT_STYLE}
              >
                {drawing.text}
              </text>
            );
          }

          case 'fibo': {
            const c1 = getScreenCoordinates(drawing.p1);
            const c2 = getScreenCoordinates(drawing.p2);
            if (!c1 || !c2) return null;
            return (
              <React.Fragment key={drawing.id}>
                <FiboLevelsGroup
                  c1={c1}
                  c2={c2}
                  strokeColor={palette.fiboStroke}
                />
              </React.Fragment>
            );
          }

          default:
            return null;
        }
      };

      return (
        <div
          style={overlayStyle}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
        >
          <svg width="100%" height="100%" style={SVG_CANVAS_STYLE}>
            {drawings.map(renderSavedDrawing)}

            {/* Tracé en direct à main levée */}
            <path
              ref={livePencilPathRef}
              fill="none"
              stroke={palette.fiboStroke}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {currentScreenDraft?.type === 'line' ? (
              <line
                x1={currentScreenDraft.x1}
                y1={currentScreenDraft.y1}
                x2={currentScreenDraft.x2}
                y2={currentScreenDraft.y2}
                stroke={palette.draftStroke}
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            ) : null}

            {currentScreenDraft?.type === 'shape' ? (
              <rect
                x={Math.min(currentScreenDraft.x1, currentScreenDraft.x2)}
                y={Math.min(currentScreenDraft.y1, currentScreenDraft.y2)}
                width={Math.abs(currentScreenDraft.x2 - currentScreenDraft.x1)}
                height={Math.abs(currentScreenDraft.y2 - currentScreenDraft.y1)}
                fill={palette.draftShapeFill}
                stroke={palette.draftStroke}
                strokeDasharray="4 4"
              />
            ) : null}

            {currentScreenDraft?.type === 'fibo' ? (
              <FiboLevelsGroup
                c1={{ x: currentScreenDraft.x1, y: currentScreenDraft.y1 }}
                c2={{ x: currentScreenDraft.x2, y: currentScreenDraft.y2 }}
                strokeColor={palette.fiboDraftStroke}
              />
            ) : null}
          </svg>

          {inlineEditor ? (
            <InlineTextEditor
              editor={inlineEditor}
              palette={palette}
              onChange={onInlineTextChange}
              onCommit={onCommitInlineText}
              onCancel={onCancelInlineText}
            />
          ) : null}
        </div>
      );
    }
  );
ChartDrawingOverlay.displayName = 'ChartDrawingOverlay';

export default ChartDrawingOverlay;
