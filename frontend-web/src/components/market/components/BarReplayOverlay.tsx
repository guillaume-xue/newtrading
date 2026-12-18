// src/components/market/components/BarReplayOverlay.tsx
'use client';

import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  REPLAY_SPEED_OPTIONS,
  ReplaySpeedMs,
  barReplayOverlayStyles as styles,
  resolveBarReplayTheme,
} from './bar-replay-overlay.styles';

export type { ReplaySpeedMs } from './bar-replay-overlay.styles';

export interface BarReplayOverlayProps {
  /** Affiche le bandeau uniquement lorsque le mode Replay est actif. */
  isVisible: boolean;
  /** Indique si la lecture automatique est en cours. */
  isPlaying: boolean;
  /** Index courant de relecture (base 0). */
  currentIndex: number;
  /** Nombre total de bougies dans l'historique OHLCV. */
  totalCandles: number;
  /** Vitesse de lecture active en millisecondes par bougie. */
  speedMs: ReplaySpeedMs;
  /** Bascule entre lecture et pause. */
  onTogglePlay: () => void;
  /** Avance manuellement d'une bougie. */
  onStepForward: () => void;
  /** Recule manuellement d'une bougie. */
  onStepBackward: () => void;
  /** Met à jour l'intervalle de vitesse de lecture. */
  onSelectSpeed: (speedMs: ReplaySpeedMs) => void;
}

/**
 * Bandeau flottant de contrôle du mode Bar Replay sur `/trade`.
 * Permet de piloter Play/Pause, la vitesse de lecture et le pas-à-pas
 * bougie par bougie dans l'historique OHLCV.
 */
export const BarReplayOverlay: React.FC<BarReplayOverlayProps> = React.memo(
  ({
    isVisible,
    isPlaying,
    currentIndex,
    totalCandles,
    speedMs,
    onTogglePlay,
    onStepForward,
    onStepBackward,
    onSelectSpeed,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolveBarReplayTheme(colors, primitives),
      [colors, primitives]
    );

    if (!isVisible) {
      return null;
    }

    const hasHistory = totalCandles > 0;
    const canStepBackward = hasHistory && currentIndex > 0;
    const canStepForward = hasHistory && currentIndex < totalCandles - 1;
    const displayIndex = hasHistory ? currentIndex + 1 : 0;

    return (
      <View style={styles.wrapper} accessibilityRole="toolbar">
        <View style={[styles.container, themed.containerThemeStyle]}>
          {/* Contrôles de transport : Reculer / Play-Pause / Avancer */}
          <View style={styles.controlsGroup}>
            <TouchableOpacity
              style={[
                styles.iconButton,
                !canStepBackward && styles.disabledButton,
              ]}
              onPress={onStepBackward}
              disabled={!canStepBackward}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Reculer d'une bougie"
            >
              <SkipBack
                size={16}
                color={
                  canStepBackward ? themed.iconColor : themed.mutedIconColor
                }
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.playButton,
                { backgroundColor: themed.primaryButtonBg },
                !hasHistory && styles.disabledButton,
              ]}
              onPress={onTogglePlay}
              disabled={!hasHistory}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={isPlaying ? 'Mettre en pause' : 'Lire'}
            >
              {isPlaying ? (
                <Pause size={16} color={themed.primaryButtonText} />
              ) : (
                <Play size={16} color={themed.primaryButtonText} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.iconButton,
                !canStepForward && styles.disabledButton,
              ]}
              onPress={onStepForward}
              disabled={!canStepForward}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Avancer d'une bougie"
            >
              <SkipForward
                size={16}
                color={
                  canStepForward ? themed.iconColor : themed.mutedIconColor
                }
              />
            </TouchableOpacity>
          </View>

          <View
            style={[styles.divider, { backgroundColor: themed.dividerColor }]}
          />

          {/* Sélecteur de vitesse (4 paliers) */}
          <View style={styles.speedGroup}>
            {REPLAY_SPEED_OPTIONS.map((option) => {
              const isSelected = speedMs === option.intervalMs;
              return (
                <TouchableOpacity
                  key={option.intervalMs}
                  style={[
                    styles.speedButton,
                    isSelected && { backgroundColor: themed.activeSpeedBg },
                  ]}
                  onPress={() => onSelectSpeed(option.intervalMs)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={option.label}
                >
                  <Text
                    style={[
                      styles.speedText,
                      {
                        color: isSelected
                          ? themed.activeSpeedText
                          : themed.inactiveSpeedText,
                      },
                    ]}
                  >
                    {option.shortLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View
            style={[styles.divider, { backgroundColor: themed.dividerColor }]}
          />

          {/* Indicateur de progression */}
          <View style={styles.counterBadge}>
            <Text style={[styles.counterText, { color: themed.counterText }]}>
              {displayIndex} / {totalCandles}
            </Text>
          </View>
        </View>
      </View>
    );
  }
);

BarReplayOverlay.displayName = 'BarReplayOverlay';
