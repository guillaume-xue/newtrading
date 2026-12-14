// components/portfolio/components/portfolio-performance-badge.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';

import ChatArrowUp from '@/assets/icons/chat-arrow-up.svg';
import ChatArrowDown from '@/assets/icons/chat-arrow-down.svg';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour PortfolioPerformanceBadge
 * ========================================================================== */

export type PerformanceDirection = 'up' | 'down';

export interface StaticImageAsset {
  src?: string;
}

export interface ResolvedPerformanceBadgeTheme {
  isUp: boolean;
  badgeTextColor: string;
  containerThemeStyle: ViewStyle;
  iconContainerThemeStyle: ViewStyle;
  textThemeStyle: TextStyle;
  maskedArrowCssStyle: React.CSSProperties;
}

/**
 * Détermine la direction (`"up"` ou `"down"`) à partir de la prop explicite,
 * de `percentage`, de `amount`, ou par défaut `"up"`.
 */
export function resolvePerformanceDirection(params: {
  direction?: PerformanceDirection;
  percentage?: number | string;
  amount?: number | string;
}): PerformanceDirection {
  const { direction, percentage, amount } = params;
  if (direction !== undefined) return direction;
  if (typeof percentage === 'number') {
    return Number.isFinite(percentage) && percentage >= 0 ? 'up' : 'down';
  }
  if (typeof amount === 'number') {
    return Number.isFinite(amount) && amount >= 0 ? 'up' : 'down';
  }
  return 'up';
}

/** Extrait l'URL source d'un import SVG statique (`next/image` ou chaîne). */
export function resolveSvgAssetSrc(
  asset: StaticImageAsset | string
): string {
  if (typeof asset === 'string') return asset;
  return asset.src ?? '';
}

/** Formate un nombre en chaîne `fr-FR` avec 2 décimales ou retourne la valeur brute. */
function formatMetricPart(
  value: number | string | undefined,
  fallback: string
): string {
  if (typeof value === 'number') {
    const safe = Number.isFinite(value) ? value : 0;
    return safe.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return value ?? fallback;
}

/**
 * Construit le texte complet de performance (ex. `"+1 250,00 $ (+12,50% YTD)"`)
 * ou retourne `label` si fourni.
 */
export function formatPerformanceBadgeText(params: {
  label?: string;
  isUp: boolean;
  amount?: number | string;
  percentage?: number | string;
  period: string;
  currency: string;
}): string {
  const { label, isUp, amount, percentage, period, currency } = params;
  if (label) return label;

  const sign = isUp ? '+' : '';
  const formattedAmount = formatMetricPart(amount, '0,00');
  const formattedPercentage = formatMetricPart(percentage, '0,00');

  return `${sign}${formattedAmount} ${currency} (${sign}${formattedPercentage}% ${period})`;
}

/** Construit le style CSS de masque vectoriel pour la flèche directionnelle. */
export function buildMaskedArrowCssStyle(
  iconSrc: string,
  color: string
): React.CSSProperties {
  const maskUrl = `url(${iconSrc})`;
  return {
    width: 16,
    height: 16,
    backgroundColor: color,
    WebkitMaskImage: maskUrl,
    maskImage: maskUrl,
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    display: 'inline-block',
  } as React.CSSProperties;
}

/**
 * Résout les styles dynamiques et la flèche masquée de
 * `PortfolioPerformanceBadge` à partir des tokens `colors` et `primitives`.
 */
export function resolvePerformanceBadgeTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  resolvedDirection: PerformanceDirection;
}): ResolvedPerformanceBadgeTheme {
  const { colors, primitives, resolvedDirection } = params;
  const isUp = resolvedDirection === 'up';

  const badgeBg = isUp
    ? colors['colors_badge_up-bg']
    : colors['colors_badge_down-bg'];
  const badgeBorder = isUp
    ? colors['colors_badge_up-border']
    : colors['colors_badge_down-border'];
  const badgeText = isUp
    ? colors['colors_badge_up-text']
    : colors['colors_badge_down-text'];

  const asset = isUp
    ? (ChatArrowUp as StaticImageAsset)
    : (ChatArrowDown as StaticImageAsset);
  const iconSrc = resolveSvgAssetSrc(asset);

  const pillRadius =
    primitives['spacing & layout_border radius_radius-full'] ?? 9999;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const paddingVertical =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const paddingHorizontal =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const fontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const lineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    isUp,
    badgeTextColor: badgeText,
    containerThemeStyle: {
      backgroundColor: badgeBg,
      borderColor: badgeBorder,
      borderRadius: pillRadius,
      borderWidth: thinBorderWidth,
      paddingVertical,
      paddingHorizontal,
    },
    iconContainerThemeStyle: {
      marginRight: paddingVertical,
    },
    textThemeStyle: {
      color: badgeText,
      fontSize,
      lineHeight,
    },
    maskedArrowCssStyle: buildMaskedArrowCssStyle(iconSrc, badgeText),
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const portfolioPerformanceBadgeStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  } as ViewStyle,
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  text: {
    fontWeight: '700',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
