// src/components/features/market/components/ChartToolbar.tsx
'use client';

import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  PanResponder,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import Image from 'next/image';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  CHART_TOOLS,
  ChartTool,
  ChartToolDefinition,
  DEFAULT_TOOLBAR_POSITION,
  DEFAULT_TOOLBAR_SIZE,
  DRAG_ACTIVATION_THRESHOLD_PX,
  ToolbarBounds,
  chartToolbarStyles as styles,
  clampToolbarPosition,
  resolveChartToolbarTheme,
} from './chart-toolbar.styles';

export type { ChartTool } from './chart-toolbar.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface ChartToolbarProps {
  /** Outil d'annotation ou curseur actuellement sélectionné. */
  activeTool: ChartTool;
  /** Callback déclenché lors de la sélection d'un outil. */
  onSelectTool: (tool: ChartTool) => void;
  /** Abscisse initiale de la barre flottante en pixels. */
  initialX?: number;
  /** Ordonnée initiale de la barre flottante en pixels. */
  initialY?: number;
  /** Bornes du conteneur parent pour limiter le déplacement. */
  bounds?: ToolbarBounds;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface DragHandleProps {
  dotColor: string;
}

/** Poignée visuelle en haut de la barre d'outils indiquant le glisser-déposer. */
const DragHandle: React.FC<DragHandleProps> = React.memo(({ dotColor }) => (
  <View style={styles.dragHandle}>
    <View style={[styles.dragDot, { backgroundColor: dotColor }]} />
    <View style={[styles.dragDot, { backgroundColor: dotColor }]} />
  </View>
));
DragHandle.displayName = 'DragHandle';

interface ChartToolButtonProps {
  tool: ChartToolDefinition;
  isActive: boolean;
  activeBgColor: string;
  borderRadius: number;
  iconStyle: React.CSSProperties;
  onSelect: (tool: ChartTool) => void;
}

/** Bouton de sélection d'un outil graphique individuel. */
const ChartToolButton: React.FC<ChartToolButtonProps> = React.memo(
  ({
    tool,
    isActive,
    activeBgColor,
    borderRadius,
    iconStyle,
    onSelect,
  }) => {
    const handlePress = useCallback(() => {
      onSelect(tool.id);
    }, [onSelect, tool.id]);

    return (
      <TouchableOpacity
        style={[
          styles.toolBtn,
          {
            borderRadius,
            backgroundColor: isActive ? activeBgColor : 'transparent',
          },
        ]}
        onPress={handlePress}
        accessibilityLabel={tool.label}
        accessibilityState={{ selected: isActive }}
        activeOpacity={0.7}
      >
        <Image
          src={tool.icon}
          alt={tool.label}
          width={18}
          height={18}
          style={iconStyle}
        />
      </TouchableOpacity>
    );
  }
);
ChartToolButton.displayName = 'ChartToolButton';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Barre d'outils flottante et déplaçable permettant de basculer entre le
 * curseur et les outils d'annotation (`ligne`, `tracé`, `texte`, `formes`,
 * `Fibonacci`) au-dessus du graphique.
 */
export const ChartToolbar: React.FC<ChartToolbarProps> = React.memo(
  ({
    activeTool,
    onSelectTool,
    initialX = DEFAULT_TOOLBAR_POSITION.x,
    initialY = DEFAULT_TOOLBAR_POSITION.y,
    bounds,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const pan = useRef(
      new Animated.ValueXY({ x: initialX, y: initialY })
    ).current;
    const currentPos = useRef({ x: initialX, y: initialY });
    const startDragPos = useRef({ x: initialX, y: initialY });
    const toolbarSize = useRef<ToolbarBounds>({ ...DEFAULT_TOOLBAR_SIZE });
    const isDragging = useRef(false);

    const themed = useMemo(
      () => resolveChartToolbarTheme(colors, primitives, isDark),
      [colors, primitives, isDark]
    );

    const commitCurrentPosition = useCallback(() => {
      isDragging.current = false;
      pan.setValue({ x: currentPos.current.x, y: currentPos.current.y });
    }, [pan]);

    useEffect(() => {
      const handleGlobalPointerUp = () => {
        if (isDragging.current) {
          commitCurrentPosition();
        }
      };

      if (typeof window !== 'undefined') {
        window.addEventListener('pointerup', handleGlobalPointerUp);
        window.addEventListener('mouseup', handleGlobalPointerUp);
      }

      return () => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('pointerup', handleGlobalPointerUp);
          window.removeEventListener('mouseup', handleGlobalPointerUp);
        }
      };
    }, [commitCurrentPosition]);

    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => false,
          onMoveShouldSetPanResponder: (_, gestureState) =>
            Math.abs(gestureState.dx) > DRAG_ACTIVATION_THRESHOLD_PX ||
            Math.abs(gestureState.dy) > DRAG_ACTIVATION_THRESHOLD_PX,
          onPanResponderGrant: () => {
            isDragging.current = true;
            startDragPos.current = { ...currentPos.current };
          },
          onPanResponderMove: (_, gestureState) => {
            const clamped = clampToolbarPosition(
              startDragPos.current.x + gestureState.dx,
              startDragPos.current.y + gestureState.dy,
              toolbarSize.current,
              bounds
            );
            currentPos.current = clamped;
            pan.setValue(clamped);
          },
          onPanResponderRelease: commitCurrentPosition,
          onPanResponderTerminate: commitCurrentPosition,
        }),
      [bounds, pan, commitCurrentPosition]
    );

    const handleLayout = useCallback((e: LayoutChangeEvent) => {
      const { width, height } = e.nativeEvent.layout;
      if (width > 0 && height > 0) {
        toolbarSize.current = { width, height };
      }
    }, []);

    const animatedContainerStyle = useMemo(
      () => ({
        transform: pan.getTranslateTransform(),
      }),
      [pan]
    );

    return (
      <Animated.View
        onLayout={handleLayout}
        {...panResponder.panHandlers}
        style={[
          styles.draggableContainer,
          themed.containerThemeStyle,
          animatedContainerStyle,
        ]}
      >
        <DragHandle dotColor={themed.dragDotColor} />

        {CHART_TOOLS.map((tool) => (
          <ChartToolButton
            key={tool.id}
            tool={tool}
            isActive={activeTool === tool.id}
            activeBgColor={themed.activeButtonBg}
            borderRadius={themed.toolButtonRadius}
            iconStyle={themed.iconCssStyle}
            onSelect={onSelectTool}
          />
        ))}
      </Animated.View>
    );
  }
);
ChartToolbar.displayName = 'ChartToolbar';

export default ChartToolbar;
