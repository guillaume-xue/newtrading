// src/components/features/market/components/ChartDrawingOverlay.tsx
'use client';

import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import { MarketDrawing, BaseDrawingPoint, TextDrawing } from '@/types/drawing';
import { ChartTool } from '@/components/market/components/ChartToolbar';
import { createSmoothSvgPath } from '@/utils/chartPath';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ANNOTATION_FONT_SIZE,
  ANNOTATION_FONT_WEIGHT,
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
  points?: ScreenPoint[];
}

const XABCD_LABELS = ['X', 'A', 'B', 'C', 'D'] as const;

export interface InlineDrawingEditorState {
  screenX: number;
  screenY: number;
  marketPoint: BaseDrawingPoint;
  text: string;
}

export interface ChartDrawingOverlayProps {
  /** Compteur de mise à jour du viewport pour recalculer les coordonnées écran lors du scroll/zoom. */
  viewportTick?: number;
  /** Active l'interception des événements souris pour tracer une annotation. */
  isDrawingActive: boolean;
  /** Indique qu'une annotation est en cours de déplacement ou redimensionnement. */
  isDraggingDrawing?: boolean;
  /** Identifiant de l'annotation actuellement sélectionnée. */
  selectedDrawingId?: string | null;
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
  onStartDragDrawing?: (
    drawingId: string,
    handle: 'body' | 'p1' | 'p2' | 'anchor' | number,
    clientX: number,
    clientY: number,
    containerRect: DOMRect
  ) => void;
  onStartEditText?: (drawing: TextDrawing, screenX: number, screenY: number) => void;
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
      isDraggingDrawing = false,
      selectedDrawingId = null,
      drawings,
      currentScreenDraft,
      inlineEditor,
      livePencilPathRef,
      getScreenCoordinates,
      onStartDragDrawing,
      onStartEditText,
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onInlineTextChange,
      onCommitInlineText,
      onCancelInlineText,
    }) => {
      const { theme } = useAppTheme();
      const { colors, isDark } = theme;
      const svgRef = useRef<SVGSVGElement | null>(null);

      const palette = useMemo(
        () => resolveDrawingPalette(colors, isDark),
        [colors, isDark]
      );

      const overlayStyle = useMemo(
        () =>
          resolveOverlayContainerStyle(
            isDrawingActive || isDraggingDrawing || Boolean(inlineEditor)
          ),
        [isDrawingActive, isDraggingDrawing, inlineEditor]
      );

      const handleDrawingMouseDown = useCallback(
        (
          e: React.MouseEvent,
          drawingId: string,
          handle: 'body' | 'p1' | 'p2' | 'anchor' | number
        ) => {
          if (isDrawingActive || !onStartDragDrawing || !svgRef.current) return;
          e.stopPropagation();
          onStartDragDrawing(
            drawingId,
            handle,
            e.clientX,
            e.clientY,
            svgRef.current.getBoundingClientRect()
          );
        },
        [isDrawingActive, onStartDragDrawing]
      );

      const renderAnchorHandle = (
        drawingId: string,
        handle: 'p1' | 'p2' | 'anchor' | number,
        pt: ScreenPoint
      ) => (
        <circle
          key={`${drawingId}-${handle}`}
          cx={pt.x}
          cy={pt.y}
          r={5}
          fill={palette.editorBg}
          stroke={palette.primaryStroke}
          strokeWidth={2}
          style={{ pointerEvents: 'auto', cursor: 'grab' }}
          onMouseDown={(e) => handleDrawingMouseDown(e, drawingId, handle)}
        />
      );

      const renderSavedDrawing = (drawing: MarketDrawing) => {
        const isSelected = drawing.id === selectedDrawingId;
        const interactiveStyle: React.CSSProperties = isDrawingActive
          ? {}
          : { pointerEvents: 'auto', cursor: 'move' };

        switch (drawing.type) {
          case 'line': {
            const c1 = getScreenCoordinates(drawing.p1);
            const c2 = getScreenCoordinates(drawing.p2);
            if (!c1 || !c2) return null;
            return (
              <g
                key={drawing.id}
                style={interactiveStyle}
                onMouseDown={(e) => handleDrawingMouseDown(e, drawing.id, 'body')}
              >
                <line
                  x1={c1.x}
                  y1={c1.y}
                  x2={c2.x}
                  y2={c2.y}
                  stroke="transparent"
                  strokeWidth={12}
                />
                <line
                  x1={c1.x}
                  y1={c1.y}
                  x2={c2.x}
                  y2={c2.y}
                  stroke={palette.primaryStroke}
                  strokeWidth={isSelected ? 3 : 2}
                />
                {isSelected && (
                  <>
                    {renderAnchorHandle(drawing.id, 'p1', c1)}
                    {renderAnchorHandle(drawing.id, 'p2', c2)}
                  </>
                )}
              </g>
            );
          }

          case 'trendline': {
            const anchor = getScreenCoordinates(drawing.anchor);
            if (!anchor) return null;
            const screenPoints = drawing.offsets.map((pt) => ({
              x: anchor.x + pt.dx,
              y: anchor.y + pt.dy,
            }));
            const pathData = createSmoothSvgPath(screenPoints);
            return (
              <g
                key={drawing.id}
                style={interactiveStyle}
                onMouseDown={(e) => handleDrawingMouseDown(e, drawing.id, 'body')}
              >
                <path
                  d={pathData}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={12}
                />
                <path
                  d={pathData}
                  fill="none"
                  stroke={palette.fiboStroke}
                  strokeWidth={isSelected ? 3.5 : 2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {isSelected && renderAnchorHandle(drawing.id, 'anchor', anchor)}
              </g>
            );
          }

          case 'shape': {
            const coords = drawing.points
              .map((pt) => getScreenCoordinates(pt))
              .filter((pt): pt is ScreenPoint => pt !== null);
            if (coords.length < 2) return null;
            const polylinePoints = coords.map((p) => `${p.x},${p.y}`).join(' ');
            const [xPt, aPt, bPt, cPt, dPt] = coords;
            return (
              <g
                key={drawing.id}
                style={interactiveStyle}
                onMouseDown={(e) => handleDrawingMouseDown(e, drawing.id, 'body')}
              >
                {xPt && aPt && bPt && (
                  <polygon
                    points={`${xPt.x},${xPt.y} ${aPt.x},${aPt.y} ${bPt.x},${bPt.y}`}
                    fill={palette.shapeFill}
                  />
                )}
                {bPt && cPt && dPt && (
                  <polygon
                    points={`${bPt.x},${bPt.y} ${cPt.x},${cPt.y} ${dPt.x},${dPt.y}`}
                    fill={palette.shapeFill}
                  />
                )}
                {xPt && bPt && (
                  <line
                    x1={xPt.x}
                    y1={xPt.y}
                    x2={bPt.x}
                    y2={bPt.y}
                    stroke={palette.primaryStroke}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                )}
                {bPt && dPt && (
                  <line
                    x1={bPt.x}
                    y1={bPt.y}
                    x2={dPt.x}
                    y2={dPt.y}
                    stroke={palette.primaryStroke}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                )}
                <polyline
                  points={polylinePoints}
                  fill="none"
                  stroke={palette.primaryStroke}
                  strokeWidth={isSelected ? 2.5 : 2}
                  strokeLinejoin="round"
                />
                {coords.map((pt, idx) => (
                  <g key={XABCD_LABELS[idx] ?? idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 4.5 : 3.5}
                      fill={palette.primaryStroke}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      fill={palette.textColor}
                      fontSize={12}
                      fontWeight={700}
                      style={ANNOTATION_TEXT_STYLE}
                    >
                      {XABCD_LABELS[idx]}
                    </text>
                    {isSelected && renderAnchorHandle(drawing.id, idx, pt)}
                  </g>
                ))}
              </g>
            );
          }

          case 'text': {
            const point = getScreenCoordinates(drawing.point);
            if (!point) return null;
            return (
              <g
                key={drawing.id}
                style={
                  isDrawingActive
                    ? {}
                    : { pointerEvents: 'auto', cursor: 'pointer' }
                }
                onMouseDown={(e) => handleDrawingMouseDown(e, drawing.id, 'body')}
                onDoubleClick={(e) => {
                  if (isDrawingActive || !onStartEditText) return;
                  e.stopPropagation();
                  onStartEditText(drawing, point.x, point.y);
                }}
              >
                <text
                  x={point.x}
                  y={point.y}
                  dominantBaseline="text-before-edge"
                  fill={palette.textColor}
                  fontSize={ANNOTATION_FONT_SIZE}
                  fontWeight={ANNOTATION_FONT_WEIGHT}
                  style={{
                    ...ANNOTATION_TEXT_STYLE,
                    textDecoration: isSelected ? 'underline' : undefined,
                  }}
                >
                  {drawing.text}
                </text>
                {isSelected && renderAnchorHandle(drawing.id, 'anchor', point)}
              </g>
            );
          }

          case 'fibo': {
            const c1 = getScreenCoordinates(drawing.p1);
            const c2 = getScreenCoordinates(drawing.p2);
            if (!c1 || !c2) return null;
            return (
              <g
                key={drawing.id}
                style={interactiveStyle}
                onMouseDown={(e) => handleDrawingMouseDown(e, drawing.id, 'body')}
              >
                <rect
                  x={Math.min(c1.x, c2.x)}
                  y={Math.min(c1.y, c2.y)}
                  width={Math.max(Math.abs(c2.x - c1.x), 40)}
                  height={Math.max(Math.abs(c2.y - c1.y), 20)}
                  fill="transparent"
                />
                <FiboLevelsGroup
                  c1={c1}
                  c2={c2}
                  strokeColor={palette.fiboStroke}
                />
                {isSelected && (
                  <>
                    {renderAnchorHandle(drawing.id, 'p1', c1)}
                    {renderAnchorHandle(drawing.id, 'p2', c2)}
                  </>
                )}
              </g>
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
          <svg ref={svgRef} width="100%" height="100%" style={SVG_CANVAS_STYLE}>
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
              <g>
                <line
                  x1={currentScreenDraft.x1}
                  y1={currentScreenDraft.y1}
                  x2={currentScreenDraft.x2}
                  y2={currentScreenDraft.y2}
                  stroke={palette.draftStroke}
                  strokeWidth={3}
                />
                <circle
                  cx={currentScreenDraft.x1}
                  cy={currentScreenDraft.y1}
                  r={4}
                  fill={palette.editorBg}
                  stroke={palette.draftStroke}
                  strokeWidth={3}
                />
              </g>
            ) : null}

            {currentScreenDraft?.type === 'shape' && currentScreenDraft.points?.length ? (
              <g>
                {currentScreenDraft.points.length >= 3 && (
                  <polygon
                    points={`${currentScreenDraft.points[0].x},${currentScreenDraft.points[0].y} ${currentScreenDraft.points[1].x},${currentScreenDraft.points[1].y} ${currentScreenDraft.points[2].x},${currentScreenDraft.points[2].y}`}
                    fill={palette.draftShapeFill}
                  />
                )}
                {currentScreenDraft.points.length >= 5 && (
                  <polygon
                    points={`${currentScreenDraft.points[2].x},${currentScreenDraft.points[2].y} ${currentScreenDraft.points[3].x},${currentScreenDraft.points[3].y} ${currentScreenDraft.points[4].x},${currentScreenDraft.points[4].y}`}
                    fill={palette.draftShapeFill}
                  />
                )}
                <polyline
                  points={currentScreenDraft.points.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke={palette.draftStroke}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                {currentScreenDraft.points.map((pt, idx) => (
                  <g key={XABCD_LABELS[idx] ?? idx}>
                    <circle cx={pt.x} cy={pt.y} r={3.5} fill={palette.draftStroke} />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      fill={palette.textColor}
                      fontSize={12}
                      fontWeight={700}
                      style={ANNOTATION_TEXT_STYLE}
                    >
                      {XABCD_LABELS[idx]}
                    </text>
                  </g>
                ))}
              </g>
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
