// components/portfolio/components/asset-allocation-card.styles.ts
import {
  DimensionValue,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour AssetAllocationCard
 * ========================================================================== */

export type AssetCategoryVariant = 'crypto' | 'action' | 'etf';

export interface AssetCategoryPalette {
  primary: string;
  secondary: string;
}

export interface ResolvedAssetAllocationCardTheme {
  palette: AssetCategoryPalette;
  cardThemeStyle: ViewStyle;
  categoryInfoThemeStyle: ViewStyle;
  bulletDotThemeStyle: ViewStyle;
  labelTextThemeStyle: TextStyle;
  percentTextThemeStyle: TextStyle;
  amountTextThemeStyle: TextStyle;
  progressTrackThemeStyle: ViewStyle;
  progressFillThemeStyle: ViewStyle;
}

/** Résout les couleurs primaire et secondaire selon la variante (`crypto`, `action`, `etf`). */
export function resolveAssetCategoryPalette(
  variant: AssetCategoryVariant,
  colors: ThemeColors
): AssetCategoryPalette {
  switch (variant) {
    case 'action':
      return {
        primary: colors['colors_badge_primary-action-bg'],
        secondary: colors['colors_badge_secondary-action-bg'],
      };
    case 'etf':
      return {
        primary: colors['colors_badge_primary-etf-bg'],
        secondary: colors['colors_badge_secondary-etf-bg'],
      };
    case 'crypto':
    default:
      return {
        primary: colors['colors_badge_primary-crypto-bg'],
        secondary: colors['colors_badge_secondary-crypto-bg'],
      };
  }
}

/** Borne une valeur de pourcentage numérique ou textuelle entre `0` et `100`. */
export function clampAllocationPercentage(percentage: number | string): number {
  const numeric =
    typeof percentage === 'number'
      ? percentage
      : parseFloat(String(percentage).replace(',', '.').replace('%', '').trim());

  if (Number.isNaN(numeric) || !Number.isFinite(numeric)) {
    return 0;
  }
  return Math.min(Math.max(numeric, 0), 100);
}

/** Formate un pourcentage (`42,5%`) si numérique, ou retourne la chaîne fournie. */
export function formatAllocationPercentage(
  percentage: number | string,
  percentDecimals: number
): string {
  if (typeof percentage === 'number') {
    const safe = Number.isFinite(percentage) ? percentage : 0;
    const formatted = safe.toLocaleString('fr-FR', {
      minimumFractionDigits: percentDecimals,
      maximumFractionDigits: percentDecimals,
    });
    return `${formatted}%`;
  }
  return percentage;
}

/** Formate un montant valorisé (`4 250,00$`) si numérique, ou retourne la chaîne fournie. */
export function formatAllocationAmount(
  amount: number | string,
  amountDecimals: number,
  currency: string
): string {
  if (typeof amount === 'number') {
    const safe = Number.isFinite(amount) ? amount : 0;
    const formatted = safe.toLocaleString('fr-FR', {
      minimumFractionDigits: amountDecimals,
      maximumFractionDigits: amountDecimals,
    });
    return `${formatted}${currency}`;
  }
  return amount;
}

/** Convertit un pourcentage borné (`0..100`) en `DimensionValue` pour la barre. */
export function toAllocationWidthDimension(
  clampedPercentage: number
): DimensionValue {
  return `${clampedPercentage}%` as DimensionValue;
}

/**
 * Résout les styles dynamiques de `AssetAllocationCard` à partir des tokens
 * `colors`, `primitives` et de la catégorie d'actif.
 */
export function resolveAssetAllocationCardTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  variant: AssetCategoryVariant;
  clampedPercentage: number;
}): ResolvedAssetAllocationCardTheme {
  const { colors, primitives, variant, clampedPercentage } = params;
  const palette = resolveAssetCategoryPalette(variant, colors);

  const cardRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const cardPadding =
    primitives['spacing & layout_padding & margin_space-4'] ?? 16;
  const rowGap =
    primitives['spacing & layout_padding & margin_space-2'] ?? 8;
  const barTopMargin =
    primitives['spacing & layout_padding & margin_space-1'] ?? 4;

  const bodyFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const bodyLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;
  const amountFontSize =
    primitives['typography_font size_font-size-16'] ?? 16;
  const amountLineHeight =
    primitives['typography_line height_line-height-24'] ?? 24;

  return {
    palette,
    cardThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_button_outline-border'],
      borderRadius: cardRadius,
      borderWidth: thinBorderWidth,
      padding: cardPadding,
      gap: rowGap,
    },
    categoryInfoThemeStyle: {
      gap: rowGap,
    },
    bulletDotThemeStyle: {
      backgroundColor: palette.primary,
    },
    labelTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: bodyFontSize,
      lineHeight: bodyLineHeight,
    },
    percentTextThemeStyle: {
      color: palette.primary,
      fontSize: bodyFontSize,
      lineHeight: bodyLineHeight,
    },
    amountTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: amountFontSize,
      lineHeight: amountLineHeight,
    },
    progressTrackThemeStyle: {
      backgroundColor: palette.secondary,
      marginTop: barTopMargin,
    },
    progressFillThemeStyle: {
      width: toAllocationWidthDimension(clampedPercentage),
      backgroundColor: palette.primary,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const assetAllocationCardStyles = StyleSheet.create({
  card: {
    width: '100%',
  } as ViewStyle,
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as ViewStyle,
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  bulletDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  } as ViewStyle,
  labelText: {
    fontWeight: '600',
  } as TextStyle,
  percentText: {
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  amountText: {
    fontWeight: '800',
    letterSpacing: -0.2,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  progressBarBackground: {
    width: '100%',
    height: 4,
    borderRadius: 9999,
    overflow: 'hidden',
  } as ViewStyle,
  progressBarFill: {
    height: '100%',
    borderRadius: 9999,
  } as ViewStyle,
});
