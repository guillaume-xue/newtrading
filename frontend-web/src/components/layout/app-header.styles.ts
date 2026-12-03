// src/components/layout/app-header.styles.ts
import type React from 'react';
import {
  ImageStyle,
  Platform,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { ThemeColors } from '@/theme';
import { StreamStatus } from '@/hooks/useMarketStream';

/* ============================================================================
 * Types & Constantes de navigation du header
 * ========================================================================== */

export type HeaderVariant = 'guest' | 'authenticated' | 'chart';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: 'markets', label: 'Marchés', href: '/' },
  { id: 'trade', label: 'Trade', href: '/trade' },
  { id: 'options', label: 'Options', href: '/options' },
  { id: 'news', label: 'Actualités', href: '/news' },
  { id: 'screener', label: 'Screener', href: '/screener' },
];

/* ============================================================================
 * Helpers de style & résolution de thème
 * ========================================================================== */

/**
 * Convertit un style React Native `ImageStyle` en `React.CSSProperties`
 * compatible avec `<Image />` de `next/image`.
 */
export function toNextImageStyle(
  style?: StyleProp<ImageStyle>
): React.CSSProperties | undefined {
  if (!style) return undefined;

  const flattened = Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean))
    : style;

  const { backgroundColor, ...rest } = flattened as Record<string, unknown>;

  return {
    ...(rest as React.CSSProperties),
    ...(typeof backgroundColor === 'string' ? { backgroundColor } : {}),
  };
}

/**
 * Retourne la couleur d'indicateur associée à l'état du flux de marché.
 */
export function resolveStreamStatusColor(
  status?: StreamStatus
): string | undefined {
  switch (status) {
    case 'CONNECTED':
      return '#22C55E';
    case 'CONNECTING':
      return '#F59E0B';
    case 'DISCONNECTED':
      return '#EF4444';
    default:
      return undefined;
  }
}

/**
 * Résout la couleur de bordure/séparateur selon le thème actif.
 */
export function resolveHeaderDividerColor(
  colors: ThemeColors,
  isDark: boolean
): string {
  return colors['colors_divider_text'] ?? (isDark ? '#30363D' : '#E2E8F0');
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const webPointerStyle: ViewStyle =
  Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : {};

const rangeDropdownShadowStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
  } as ViewStyle,
  default: {
    elevation: 6,
  },
}) as ViewStyle;

const settingsPopoverShadowStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16)',
  } as ViewStyle,
  default: {
    elevation: 10,
  },
}) as ViewStyle;

const notifDropdownShadowStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
  } as ViewStyle,
  default: {
    elevation: 10,
  },
}) as ViewStyle;

export const appHeaderStyles = StyleSheet.create({
  reconnectBanner: {
    height: 32,
    backgroundColor: '#FEF3C7',
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    zIndex: 70,
    gap: 8,
  } as ViewStyle,
  reconnectText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  } as ViewStyle,
  networkStatusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 4,
  } as ViewStyle,
  headerContainer: {
    height: 64,
    width: '100%',
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 60,
  } as ViewStyle,
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  } as ViewStyle,
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    ...webPointerStyle,
  } as ViewStyle,
  brandTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  } as TextStyle,
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,
  navItem: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  } as ViewStyle,
  navText: {
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
  navTextActive: {
    fontWeight: '700',
  } as TextStyle,
  navTextInactive: {
    fontWeight: '500',
  } as TextStyle,
  chartToolsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    gap: 8,
  } as ViewStyle,
  chartSearchWrapper: {
    width: 140,
    overflow: 'hidden',
  } as ViewStyle,
  rangeSelectorWrapper: {
    position: 'relative',
    zIndex: 70,
  } as ViewStyle,
  rangeButton: {
    minWidth: 38,
    height: 30,
    paddingHorizontal: 6,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  rangeDropdown: {
    position: 'absolute',
    top: 36,
    left: 0,
    minWidth: 64,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 4,
    zIndex: 80,
    ...rangeDropdownShadowStyle,
  } as ViewStyle,
  rangeDropdownItem: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
  } as ViewStyle,
  rangeDropdownText: {
    fontSize: 12,
  } as TextStyle,
  alarmChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 30,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  } as ViewStyle,
  chipText: {
    fontSize: 12,
    fontWeight: '700',
  } as TextStyle,
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  headerActionButton: {
    minHeight: 30,
    paddingVertical: 4,
    paddingHorizontal: 10,
  } as ViewStyle,
  centerSearchWrapper: {
    width: 220,
    marginLeft: 12,
    marginRight: 'auto',
    overflow: 'hidden',
  } as ViewStyle,
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  } as ViewStyle,
  authLoadingPlaceholder: {
    height: 32,
    minWidth: 160,
  } as ViewStyle,
  guestActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  authActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  } as ViewStyle,
  iconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  notifWrapper: {
    position: 'relative',
    zIndex: 90,
  } as ViewStyle,
  settingsWrapper: {
    position: 'relative',
    zIndex: 95,
  } as ViewStyle,
  settingsBackdrop: {
    flex: 1,
    backgroundColor: 'transparent',
  } as ViewStyle,
  settingsPopoverModal: {
    position: 'absolute',
    top: 60,
    right: 56,
    minWidth: 210,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    ...settingsPopoverShadowStyle,
  } as ViewStyle,
  settingsUserRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
  } as ViewStyle,
  settingsUserEmail: {
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  logoutActionRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  } as ViewStyle,
  logoutActionText: {
    fontSize: 13,
    fontWeight: '700',
  } as TextStyle,
  actionIconBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  } as ViewStyle,
  themeToggleBtn: {
    borderRadius: 8,
  } as ViewStyle,
  activeProfileBtn: {
    borderRadius: 8,
  } as ViewStyle,
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  } as TextStyle,
  notifDropdown: {
    position: 'absolute',
    top: 36,
    right: 0,
    width: 300,
    maxHeight: 380,
    borderRadius: 8,
    borderWidth: 1,
    zIndex: 100,
    overflow: 'hidden',
    ...notifDropdownShadowStyle,
  } as ViewStyle,
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  } as ViewStyle,
  notifHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
  } as TextStyle,
  notifActionLink: {
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  notifList: {
    maxHeight: 300,
  } as ViewStyle,
  notifEmptyText: {
    padding: 16,
    fontSize: 12,
    textAlign: 'center',
  } as TextStyle,
  notifItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  } as ViewStyle,
  notifItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  } as ViewStyle,
  notifAsset: {
    fontSize: 13,
    fontWeight: '700',
  } as TextStyle,
  notifTagTriggered: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  } as TextStyle,
  notifDetails: {
    fontSize: 12,
    marginBottom: 2,
  } as TextStyle,
  notifDate: {
    fontSize: 10,
  } as TextStyle,
});
