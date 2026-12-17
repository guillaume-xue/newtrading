// src/hooks/useChartDrawings.ts
'use client';

import React, { useState, useRef, RefObject, useCallback, useEffect } from 'react';
import { IChartApi, ISeriesApi, UTCTimestamp } from 'lightweight-charts';

import { ChartTool } from '@/components/market/components/ChartToolbar';
import {
  MarketDrawing,
  BaseDrawingPoint,
  FreehandDrawing,
  TextDrawing,
} from '@/types/drawing';
import { createSmoothSvgPath } from '@/utils/chartPath';

const MIN_DRAG_DISTANCE_PX = 8;
const MIN_PENCIL_STEP_PX = 2;

export interface UseChartDrawingsParams {
  /** Référence vers l'instance `lightweight-charts`. */
  chartRef: RefObject<IChartApi | null>;
  /** Référence vers la série active (`Candlestick` ou `Area`). */
  seriesRef: RefObject<ISeriesApi<'Candlestick'> | ISeriesApi<'Area'> | null>;
  /** Symbole actif pour cloisonner les annotations par actif. */
  symbol: string;
  /** Outil d'annotation actuellement sélectionné. */
  activeTool: ChartTool;
  /** Callback notifiant la présence d'annotations tracées. */
  onDrawingsChange?: (hasDrawings: boolean) => void;
  /** Callback déclenché après la validation d'une annotation (ex. retour au curseur). */
  onDrawingComplete?: () => void;
}

/**
 * Gère l'état et les interactions souris (main levée, ligne, rectangle,
 * niveaux de Fibonacci et notes texte) sur un graphique `lightweight-charts`.
 */
export const useChartDrawings = ({
  chartRef,
  seriesRef,
  symbol,
  activeTool,
  onDrawingsChange,
  onDrawingComplete,
}: UseChartDrawingsParams) => {
  const drawingsBySymbolRef = useRef<Map<string, MarketDrawing[]>>(new Map());
  const [drawings, setDrawings] = useState<MarketDrawing[]>([]);
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(null);
  const [currentScreenDraft, setCurrentScreenDraft] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    type: ChartTool;
  } | null>(null);

  const [inlineEditor, setInlineEditor] = useState<{
    screenX: number;
    screenY: number;
    marketPoint: BaseDrawingPoint;
    text: string;
    editingId?: string;
  } | null>(null);

  const livePencilPathRef = useRef<SVGPathElement | null>(null);
  const livePencilPointsRef = useRef<{ x: number; y: number }[]>([]);
  const livePencilAnchorRef = useRef<BaseDrawingPoint | null>(null);
  const isPencilDrawingRef = useRef(false);

  const [dragStart, setDragStart] = useState<{
    x: number;
    y: number;
    point: BaseDrawingPoint;
  } | null>(null);

  const [xabcdPoints, setXabcdPoints] = useState<
    { x: number; y: number; point: BaseDrawingPoint }[]
  >([]);

  const [isDraggingDrawing, setIsDraggingDrawing] = useState(false);
  const drawingDragRef = useRef<{
    drawingId: string;
    handle: 'body' | 'p1' | 'p2' | 'anchor' | number;
    startX: number;
    startY: number;
    initialDrawing: MarketDrawing;
  } | null>(null);

  const updateDrawings = useCallback(
    (updater: (prev: MarketDrawing[]) => MarketDrawing[]) => {
      setDrawings((prev) => {
        const next = updater(prev);
        drawingsBySymbolRef.current.set(symbol, next);
        onDrawingsChange?.(next.length > 0);
        return next;
      });
    },
    [symbol, onDrawingsChange]
  );

  // Cloisonne les annotations par symbole lors d'un changement d'actif
  useEffect(() => {
    const saved = drawingsBySymbolRef.current.get(symbol) ?? [];
    setDrawings(saved);
    setSelectedDrawingId(null);
    setInlineEditor(null);
    setCurrentScreenDraft(null);
    setDragStart(null);
    setIsDraggingDrawing(false);
    drawingDragRef.current = null;
    isPencilDrawingRef.current = false;
    livePencilPointsRef.current = [];
    livePencilAnchorRef.current = null;
    livePencilPathRef.current?.setAttribute('d', '');
    onDrawingsChange?.(saved.length > 0);
  }, [symbol, onDrawingsChange]);

  const getMarketPoint = useCallback(
    (x: number, y: number): BaseDrawingPoint | null => {
      if (!chartRef.current || !seriesRef.current) return null;
      const price = seriesRef.current.coordinateToPrice(y);
      const time = chartRef.current
        .timeScale()
        .coordinateToTime(x) as UTCTimestamp | null;
      return price === null || time === null ? null : { price, time };
    },
    [chartRef, seriesRef]
  );

  const getScreenCoordinates = useCallback(
    (point: BaseDrawingPoint): { x: number; y: number } | null => {
      if (!chartRef.current || !seriesRef.current) return null;
      const timeScale = chartRef.current.timeScale();
      let x = timeScale.timeToCoordinate(point.time);

      // Fallback lorsque `point.time` ne correspond pas exactement à une bougie
      // (ex. changement de `selectedRange`) ou sort temporairement de la plage
      if (x === null || !Number.isFinite(x)) {
        const seriesData = seriesRef.current.data();
        if (seriesData.length > 0) {
          const targetTime = point.time as number;
          let lo = 0;
          let hi = seriesData.length - 1;

          while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            const midTime = seriesData[mid].time as number;
            if (midTime === targetTime) {
              lo = mid;
              hi = mid;
              break;
            }
            if (midTime < targetTime) {
              lo = mid + 1;
            } else {
              hi = mid - 1;
            }
          }

          if (hi < 0) {
            x = timeScale.timeToCoordinate(seriesData[0].time);
          } else if (lo >= seriesData.length) {
            x = timeScale.timeToCoordinate(seriesData[seriesData.length - 1].time);
          } else {
            const tLo = seriesData[hi].time as number;
            const tHi = seriesData[lo].time as number;
            const xLo = timeScale.timeToCoordinate(seriesData[hi].time);
            const xHi = timeScale.timeToCoordinate(seriesData[lo].time);
            if (
              xLo !== null &&
              xHi !== null &&
              Number.isFinite(xLo) &&
              Number.isFinite(xHi) &&
              tHi > tLo
            ) {
              const ratio = (targetTime - tLo) / (tHi - tLo);
              x = (xLo + ratio * (xHi - xLo)) as typeof x;
            } else {
              x = xLo ?? xHi;
            }
          }
        }
      }

      const y = seriesRef.current.priceToCoordinate(point.price);
      if (x === null || y === null || !Number.isFinite(x) || !Number.isFinite(y)) {
        return null;
      }
      return { x, y };
    },
    [chartRef, seriesRef]
  );

  const commitInlineText = useCallback(() => {
    if (!inlineEditor) return;
    const trimmed = inlineEditor.text.trim();
    if (inlineEditor.editingId) {
      const editId = inlineEditor.editingId;
      if (trimmed.length > 0) {
        updateDrawings((prev) =>
          prev.map((d) =>
            d.id === editId && d.type === 'text' ? { ...d, text: trimmed } : d
          )
        );
      } else {
        updateDrawings((prev) => prev.filter((d) => d.id !== editId));
        setSelectedDrawingId((prev) => (prev === editId ? null : prev));
      }
    } else if (trimmed.length > 0) {
      const newText: TextDrawing = {
        id: `text-${Date.now()}`,
        type: 'text',
        point: inlineEditor.marketPoint,
        text: trimmed,
      };
      updateDrawings((prev) => [...prev, newText]);
      setSelectedDrawingId(newText.id);
    }
    setInlineEditor(null);
  }, [inlineEditor, updateDrawings]);

  const deleteSelectedDrawing = useCallback(() => {
    if (!selectedDrawingId) return false;
    const targetId = selectedDrawingId;
    updateDrawings((prev) => prev.filter((d) => d.id !== targetId));
    setSelectedDrawingId(null);
    return true;
  }, [selectedDrawingId, updateDrawings]);

  const cancelActiveAction = useCallback(() => {
    if (inlineEditor) {
      setInlineEditor(null);
      return true;
    }
    if (isPencilDrawingRef.current || dragStart || currentScreenDraft) {
      isPencilDrawingRef.current = false;
      livePencilPointsRef.current = [];
      livePencilAnchorRef.current = null;
      livePencilPathRef.current?.setAttribute('d', '');
      setDragStart(null);
      setXabcdPoints([]);
      setCurrentScreenDraft(null);
      return true;
    }
    if (isDraggingDrawing) {
      drawingDragRef.current = null;
      setIsDraggingDrawing(false);
      return true;
    }
    if (selectedDrawingId) {
      setSelectedDrawingId(null);
      return true;
    }
    return false;
  }, [inlineEditor, dragStart, currentScreenDraft, isDraggingDrawing, selectedDrawingId]);

  const startEditText = useCallback(
    (drawing: TextDrawing, screenX: number, screenY: number) => {
      setSelectedDrawingId(drawing.id);
      setInlineEditor({
        screenX,
        screenY,
        marketPoint: drawing.point,
        text: drawing.text,
        editingId: drawing.id,
      });
    },
    []
  );

  const startDragDrawing = useCallback(
    (
      drawingId: string,
      handle: 'body' | 'p1' | 'p2' | 'anchor' | number,
      clientX: number,
      clientY: number,
      containerRect: DOMRect
    ) => {
      const target = drawings.find((d) => d.id === drawingId);
      if (!target) return;
      setSelectedDrawingId(drawingId);
      drawingDragRef.current = {
        drawingId,
        handle,
        startX: clientX - containerRect.left,
        startY: clientY - containerRect.top,
        initialDrawing: target,
      };
      setIsDraggingDrawing(true);
    },
    [drawings]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (activeTool === 'crosshair') return;
      if (inlineEditor) {
        commitInlineText();
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const marketPoint = getMarketPoint(x, y);
      if (!marketPoint) return;

      if (activeTool === 'text') {
        setInlineEditor({ screenX: x, screenY: y, marketPoint, text: '' });
        return;
      }

      if (activeTool === 'trendline') {
        isPencilDrawingRef.current = true;
        livePencilAnchorRef.current = marketPoint;
        livePencilPointsRef.current = [{ x, y }];
        livePencilPathRef.current?.setAttribute('d', `M ${x} ${y} L ${x} ${y}`);
        return;
      }

      if (activeTool === 'line' || activeTool === 'fibo') {
        if (!dragStart) {
          setDragStart({ x, y, point: marketPoint });
          setCurrentScreenDraft({ x1: x, y1: y, x2: x, y2: y, type: activeTool });
        } else {
          if (Math.hypot(x - dragStart.x, y - dragStart.y) > MIN_DRAG_DISTANCE_PX) {
            const drawing: MarketDrawing = {
              id: `${activeTool}-${Date.now()}`,
              type: activeTool,
              p1: dragStart.point,
              p2: marketPoint,
            };
            updateDrawings((prev) => [...prev, drawing]);
            setSelectedDrawingId(drawing.id);
            onDrawingComplete?.();
          }
          setDragStart(null);
          setCurrentScreenDraft(null);
        }
        return;
      }

      if (activeTool === 'shape') {
        const nextPoints = [...xabcdPoints, { x, y, point: marketPoint }];
        if (nextPoints.length >= 5) {
          const drawing: MarketDrawing = {
            id: `shape-${Date.now()}`,
            type: 'shape',
            points: nextPoints.slice(0, 5).map((p) => p.point),
          };
          updateDrawings((prev) => [...prev, drawing]);
          setSelectedDrawingId(drawing.id);
          setXabcdPoints([]);
          setCurrentScreenDraft(null);
          onDrawingComplete?.();
        } else {
          setXabcdPoints(nextPoints);
          setCurrentScreenDraft({
            x1: nextPoints[0].x,
            y1: nextPoints[0].y,
            x2: x,
            y2: y,
            type: 'shape',
            points: nextPoints.map((p) => ({ x: p.x, y: p.y })),
          });
        }
        return;
      }

      setDragStart({ x, y, point: marketPoint });
      setCurrentScreenDraft({ x1: x, y1: y, x2: x, y2: y, type: activeTool });
    },
    [activeTool, inlineEditor, dragStart, xabcdPoints, commitInlineText, getMarketPoint, updateDrawings, onDrawingComplete]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (inlineEditor) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (drawingDragRef.current) {
        const drag = drawingDragRef.current;
        const dx = x - drag.startX;
        const dy = y - drag.startY;
        const initial = drag.initialDrawing;

        updateDrawings((prev) =>
          prev.map((d) => {
            if (d.id !== drag.drawingId) return d;

            if (initial.type === 'text') {
              const sc = getScreenCoordinates(initial.point);
              if (!sc) return d;
              const nextPt = getMarketPoint(sc.x + dx, sc.y + dy);
              return nextPt ? { ...d, point: nextPt } : d;
            }

            if (initial.type === 'trendline') {
              const sc = getScreenCoordinates(initial.anchor);
              if (!sc) return d;
              const nextAnchor = getMarketPoint(sc.x + dx, sc.y + dy);
              return nextAnchor ? { ...d, anchor: nextAnchor } : d;
            }

            if (initial.type === 'shape') {
              if (typeof drag.handle === 'number') {
                const nextPt = getMarketPoint(x, y);
                if (!nextPt) return d;
                const nextPoints = [...initial.points];
                nextPoints[drag.handle] = nextPt;
                return { ...d, points: nextPoints };
              }
              const moved = initial.points.map((pt) => {
                const sc = getScreenCoordinates(pt);
                return sc ? getMarketPoint(sc.x + dx, sc.y + dy) : null;
              });
              if (moved.some((m) => !m)) return d;
              return { ...d, points: moved as BaseDrawingPoint[] };
            }

            if (drag.handle === 'p1') {
              const nextP1 = getMarketPoint(x, y);
              return nextP1 ? { ...d, p1: nextP1 } : d;
            }

            if (drag.handle === 'p2') {
              const nextP2 = getMarketPoint(x, y);
              return nextP2 ? { ...d, p2: nextP2 } : d;
            }

            const sc1 = getScreenCoordinates(initial.p1);
            const sc2 = getScreenCoordinates(initial.p2);
            if (!sc1 || !sc2) return d;
            const nextP1 = getMarketPoint(sc1.x + dx, sc1.y + dy);
            const nextP2 = getMarketPoint(sc2.x + dx, sc2.y + dy);
            return nextP1 && nextP2 ? { ...d, p1: nextP1, p2: nextP2 } : d;
          })
        );
        return;
      }

      if (activeTool === 'crosshair') return;

      if (activeTool === 'trendline' && isPencilDrawingRef.current) {
        const pts = livePencilPointsRef.current;
        const last = pts[pts.length - 1];
        if (last && Math.hypot(x - last.x, y - last.y) >= MIN_PENCIL_STEP_PX) {
          pts.push({ x, y });
          livePencilPathRef.current?.setAttribute(
            'd',
            createSmoothSvgPath(pts)
          );
        }
        return;
      }

      if (activeTool === 'shape' && xabcdPoints.length > 0) {
        setCurrentScreenDraft({
          x1: xabcdPoints[0].x,
          y1: xabcdPoints[0].y,
          x2: x,
          y2: y,
          type: 'shape',
          points: [
            ...xabcdPoints.map((p) => ({ x: p.x, y: p.y })),
            { x, y },
          ],
        });
        return;
      }

      if (dragStart) {
        setCurrentScreenDraft({
          x1: dragStart.x,
          y1: dragStart.y,
          x2: x,
          y2: y,
          type: activeTool,
        });
      }
    },
    [activeTool, inlineEditor, dragStart, xabcdPoints, getMarketPoint, getScreenCoordinates, updateDrawings]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (drawingDragRef.current) {
        drawingDragRef.current = null;
        setIsDraggingDrawing(false);
        return;
      }

      if (activeTool === 'crosshair' || inlineEditor) return;

      if (activeTool === 'trendline' && isPencilDrawingRef.current) {
        isPencilDrawingRef.current = false;
        const recorded = livePencilPointsRef.current;
        const anchor = livePencilAnchorRef.current;

        if (recorded.length > 2 && anchor) {
          const origin = recorded[0];
          const newFreehand: FreehandDrawing = {
            id: `pencil-${Date.now()}`,
            type: 'trendline',
            anchor,
            offsets: recorded.map((p) => ({
              dx: p.x - origin.x,
              dy: p.y - origin.y,
            })),
          };
          updateDrawings((prev) => [...prev, newFreehand]);
          setSelectedDrawingId(newFreehand.id);
        }

        livePencilPointsRef.current = [];
        livePencilAnchorRef.current = null;
        livePencilPathRef.current?.setAttribute('d', '');
        return;
      }

      if (activeTool === 'line' || activeTool === 'fibo' || activeTool === 'shape') return;

      if (activeTool === 'shape' && xabcdPoints.length > 0) {
        setCurrentScreenDraft({
          x1: xabcdPoints[0].x,
          y1: xabcdPoints[0].y,
          x2: x,
          y2: y,
          type: 'shape',
          points: [
            ...xabcdPoints.map((p) => ({ x: p.x, y: p.y })),
            { x, y },
          ],
        });
        return;
      }

      if (dragStart) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const endMarketPoint = getMarketPoint(x, y);

        if (
          endMarketPoint &&
          Math.hypot(x - dragStart.x, y - dragStart.y) > MIN_DRAG_DISTANCE_PX
        ) {
          let drawing: MarketDrawing | null = null;
          if (activeTool === 'line') {
            drawing = {
              id: `line-${Date.now()}`,
              type: 'line',
              p1: dragStart.point,
              p2: endMarketPoint,
            };
          } else if (activeTool === 'shape') {
            drawing = {
              id: `shape-${Date.now()}`,
              type: 'shape',
              p1: dragStart.point,
              p2: endMarketPoint,
            };
          } else if (activeTool === 'fibo') {
            drawing = {
              id: `fibo-${Date.now()}`,
              type: 'fibo',
              p1: dragStart.point,
              p2: endMarketPoint,
            };
          }
          if (drawing) {
            updateDrawings((prev) => [...prev, drawing]);
            setSelectedDrawingId(drawing.id);
            onDrawingComplete?.();
          }
        }
        setDragStart(null);
        setCurrentScreenDraft(null);
      }
    },
    [activeTool, inlineEditor, dragStart, getMarketPoint, updateDrawings]
  );

  return {
    drawings,
    selectedDrawingId,
    isDraggingDrawing,
    currentScreenDraft,
    inlineEditor,
    livePencilPathRef,
    setInlineEditor,
    setSelectedDrawingId,
    commitInlineText,
    getScreenCoordinates,
    startDragDrawing,
    startEditText,
    deleteSelectedDrawing,
    cancelActiveAction,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
};

export default useChartDrawings;
