// components/portfolio/components/PortfolioPerformanceBadge.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  PerformanceDirection,
  formatPerformanceBadgeText,
  portfolioPerformanceBadgeStyles as styles,
  resolvePerformanceBadgeTheme,
  resolvePerformanceDirection,
} from './portfolio-performance-badge.styles';

export type { PerformanceDirection } from './portfolio-performance-badge.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PortfolioPerformanceBadgeProps {
  /** Force la direction (`"up"` ou `"down"`), sinon déduite de `percentage` / `amount`. */
  direction?: PerformanceDirection;
  /** Texte personnalisé remplaçant le formatage automatique montant + pourcentage. */
  label?: string;
  /** Gain ou perte absolue sur la période. */
  amount?: number | string;
  /** Variation relative en pourcentage sur la période. */
  percentage?: number | string;
  /** Libellé de période affiché entre parenthèses (par défaut `"YTD"`). */
  period?: string;
  /** Symbole de devise affiché à côté du montant (par défaut `"$"`). */
  currency?: string;
  /** Icône personnalisée remplaçant la flèche directionnelle masquée. */
  customIcon?: React.ReactNode;
  /** Styles additionnels appliqués au conteneur du badge. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels appliqués au texte du badge. */
  textStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface PerformanceDirectionIconProps {
  customIcon?: React.ReactNode;
  iconContainerStyle: ViewStyle;
  maskedArrowCssStyle: React.CSSProperties;
}

/** Affiche l'icône personnalisée ou la flèche directionnelle colorée par masque CSS. */
const PerformanceDirectionIcon: React.FC<PerformanceDirectionIconProps> =
  React.memo(({ customIcon, iconContainerStyle, maskedArrowCssStyle }) => (
    <View style={[styles.iconContainer, iconContainerStyle]}>
      {customIcon ? (
        customIcon
      ) : (
        <div style={maskedArrowCssStyle} aria-hidden="true" />
      )}
    </View>
  ));
PerformanceDirectionIcon.displayName = 'PerformanceDirectionIcon';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Badge pilule synthétisant la performance du portefeuille (montant, variation
 * en pourcentage et période) avec coloration et flèche haussière/baissière.
 */
export const PortfolioPerformanceBadge: React.FC<PortfolioPerformanceBadgeProps> =
  React.memo(
    ({
      direction,
      label,
      amount,
      percentage,
      period = 'YTD',
      currency = '$',
      customIcon,
      style,
      textStyle,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const resolvedDirection = useMemo(
        () =>
          resolvePerformanceDirection({
            direction,
            percentage,
            amount,
          }),
        [direction, percentage, amount]
      );

      const themed = useMemo(
        () =>
          resolvePerformanceBadgeTheme({
            colors,
            primitives,
            resolvedDirection,
          }),
        [colors, primitives, resolvedDirection]
      );

      const formattedText = useMemo(
        () =>
          formatPerformanceBadgeText({
            label,
            isUp: themed.isUp,
            amount,
            percentage,
            period,
            currency,
          }),
        [label, themed.isUp, amount, percentage, period, currency]
      );

      return (
        <View style={[styles.container, themed.containerThemeStyle, style]}>
          <PerformanceDirectionIcon
            customIcon={customIcon}
            iconContainerStyle={themed.iconContainerThemeStyle}
            maskedArrowCssStyle={themed.maskedArrowCssStyle}
          />

          <Text
            style={[styles.text, themed.textThemeStyle, textStyle]}
            numberOfLines={1}
          >
            {formattedText}
          </Text>
        </View>
      );
    }
  );
PortfolioPerformanceBadge.displayName = 'PortfolioPerformanceBadge';

export default PortfolioPerformanceBadge;
