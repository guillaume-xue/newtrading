// components/portfolio/components/AssetAllocationCard.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  AssetCategoryVariant,
  assetAllocationCardStyles as styles,
  clampAllocationPercentage,
  formatAllocationAmount,
  formatAllocationPercentage,
  resolveAssetAllocationCardTheme,
} from './asset-allocation-card.styles';

export type { AssetCategoryVariant } from './asset-allocation-card.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AssetAllocationCardProps {
  /** Catégorie thématique (`"crypto"`, `"action"` ou `"etf"`). */
  variant?: AssetCategoryVariant;
  /** Libellé affiché à côté de la puce (par défaut `"Crypto"`). */
  label?: string;
  /** Pourcentage de répartition dans le portefeuille. */
  percentage: number | string;
  /** Montant valorisé associé à cette catégorie. */
  amount: number | string;
  /** Devise utilisée pour formater un montant numérique (par défaut `"$"`). */
  currency?: string;
  /** Nombre de décimales pour un montant numérique (par défaut `2`). */
  amountDecimals?: number;
  /** Nombre de décimales pour un pourcentage numérique (par défaut `1`). */
  percentDecimals?: number;
  /** Styles additionnels appliqués au conteneur de la carte. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface AllocationProgressBarProps {
  clampedPercentage: number;
  trackStyle: ViewStyle;
  fillStyle: ViewStyle;
}

/** Barre horizontale illustrant la part relative d'une catégorie d'actifs. */
const AllocationProgressBar: React.FC<AllocationProgressBarProps> = React.memo(
  ({ clampedPercentage, trackStyle, fillStyle }) => (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clampedPercentage),
      }}
      style={[styles.progressBarBackground, trackStyle]}
    >
      <View style={[styles.progressBarFill, fillStyle]} />
    </View>
  )
);
AllocationProgressBar.displayName = 'AllocationProgressBar';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Carte de répartition de portefeuille affichant la catégorie d'actif, son
 * poids en pourcentage, sa valorisation et une barre de progression thématisée.
 */
export const AssetAllocationCard: React.FC<AssetAllocationCardProps> =
  React.memo(
    ({
      variant = 'crypto',
      label = 'Crypto',
      percentage,
      amount,
      currency = '$',
      amountDecimals = 2,
      percentDecimals = 1,
      style,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const clampedPercentage = useMemo(
        () => clampAllocationPercentage(percentage),
        [percentage]
      );

      const formattedPercentage = useMemo(
        () => formatAllocationPercentage(percentage, percentDecimals),
        [percentage, percentDecimals]
      );

      const formattedAmount = useMemo(
        () => formatAllocationAmount(amount, amountDecimals, currency),
        [amount, amountDecimals, currency]
      );

      const themed = useMemo(
        () =>
          resolveAssetAllocationCardTheme({
            colors,
            primitives,
            variant,
            clampedPercentage,
          }),
        [colors, primitives, variant, clampedPercentage]
      );

      return (
        <View style={[styles.card, themed.cardThemeStyle, style]}>
          {/* Ligne 1 : Puce + Libellé à gauche, Pourcentage à droite */}
          <View style={styles.topRow}>
            <View
              style={[styles.categoryInfo, themed.categoryInfoThemeStyle]}
            >
              <View
                style={[styles.bulletDot, themed.bulletDotThemeStyle]}
              />
              <Text
                style={[styles.labelText, themed.labelTextThemeStyle]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>

            <Text
              style={[styles.percentText, themed.percentTextThemeStyle]}
              numberOfLines={1}
            >
              {formattedPercentage}
            </Text>
          </View>

          {/* Ligne 2 : Montant valorisé */}
          <Text
            style={[styles.amountText, themed.amountTextThemeStyle]}
            numberOfLines={1}
          >
            {formattedAmount}
          </Text>

          {/* Ligne 3 : Barre de progression horizontale */}
          <AllocationProgressBar
            clampedPercentage={clampedPercentage}
            trackStyle={themed.progressTrackThemeStyle}
            fillStyle={themed.progressFillThemeStyle}
          />
        </View>
      );
    }
  );
AssetAllocationCard.displayName = 'AssetAllocationCard';

export default AssetAllocationCard;
