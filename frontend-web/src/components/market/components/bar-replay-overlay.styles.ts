// src/components/market/components/bar-replay-overlay.styles.ts
import { StyleSheet, ViewStyle, TextStyle } from 'react-native';

import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Constantes de vitesse pour BarReplayOverlay
 * ========================================================================== */

export type ReplaySpeedMs = 3000 | 2000 | 1000 | 500;

export interface ReplaySpeedOption {
  intervalMs: ReplaySpeedMs;
  label: string;
  shortLabel: string;
}

export const REPLAY_SPEED_OPTIONS: readonly ReplaySpeedOption[] = [
  { intervalMs: 3000, label: '1 bougie / 3 s', shortLabel: '3s' },
  { intervalMs: 2000, label: '1 bougie / 2 s', shortLabel: '2s' },
  { intervalMs: 1000, label: '1 bougie / 1 s', shortLabel: '1s' },
  { intervalMs: 500, label: '1 bougie / 0,5 s', shortLabel: '0,5s' },
] as const;

export const DEFAULT_REPLAY_SPEED_MS: ReplaySpeedMs = 1000;

export interface ResolvedBarReplayTheme {
  containerThemeStyle: ViewStyle;
  dividerColor: string;
  primaryButtonBg: string;
  primaryButtonText: string;
  iconColor: string;
  mutedIconColor: string;
  activeSpeedBg: string;
  activeSpeedText: string;
  inactiveSpeedText: string;
  counterText: string;
}

export function resolveBarReplayTheme(
  colors: ThemeColors,
  primitives: PrimitivesTokens
): ResolvedBarReplayTheme {
  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_primary'],
      borderColor: colors['colors_divider_text'],
      borderWidth: primitives['border width_border-thin'] ?? 1,
      borderRadius: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.14,
      shadowRadius: 12,
      elevation: 6,
    },
    dividerColor: colors['colors_divider_text'],
    primaryButtonBg: '#2563EB',
    primaryButtonText: '#FFFFFF',
    iconColor: colors['colors_text_primary'],
    mutedIconColor: colors['colors_text_secondary'],
    activeSpeedBg: colors['colors_bg_secondary'],
    activeSpeedText: colors['colors_text_primary'],
    inactiveSpeedText: colors['colors_text_secondary'],
    counterText: colors['colors_text_secondary'],
  };
}

export const barReplayOverlayStyles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 25,
    pointerEvents: 'box-none',
  } as ViewStyle,
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    pointerEvents: 'auto',
  } as ViewStyle,
  controlsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  playButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  disabledButton: {
    opacity: 0.4,
  } as ViewStyle,
  divider: {
    width: 1,
    height: 20,
    marginHorizontal: 4,
  } as ViewStyle,
  speedGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,
  speedButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  speedText: {
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  counterBadge: {
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  counterText: {
    fontSize: 12,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
