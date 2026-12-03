// src/components/layout/feature-coming-soon.styles.ts
import {
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour FeatureComingSoon
 * ========================================================================== */

export interface ResolvedFeatureComingSoonThemeStyle {
  containerThemeStyle: ViewStyle;
  cardThemeStyle: ViewStyle;
  badgeThemeStyle: ViewStyle;
  badgeTextThemeStyle: TextStyle;
  titleThemeStyle: TextStyle;
  descriptionThemeStyle: TextStyle;
}

const cardElevationStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
  } as ViewStyle,
  default: {
    elevation: 4,
  },
}) as ViewStyle;

const cardDarkElevationStyle: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
  } as ViewStyle,
  default: {
    elevation: 4,
  },
}) as ViewStyle;

/**
 * Résout les styles dynamiques de la page d'attente de fonctionnalité à partir
 * des tokens `colors` et `primitives` du thème actif et du mode sombre.
 */
export function resolveFeatureComingSoonThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens,
  isDark: boolean
): ResolvedFeatureComingSoonThemeStyle {
  const cardRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 12;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;
  const titleFontSize =
    primitives['typography_font size_font-size-24'] ?? 24;
  const titleLineHeight =
    primitives['typography_line height_line-height-32'] ?? 32;
  const descriptionFontSize =
    primitives['typography_font size_font-size-14'] ?? 14;
  const descriptionLineHeight =
    primitives['typography_line height_line-height-20'] ?? 20;

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_primary'],
    },
    cardThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderColor: colors['colors_divider_text'],
      borderRadius: cardRadius,
      borderWidth: thinBorderWidth,
      ...(isDark ? cardDarkElevationStyle : cardElevationStyle),
    },
    badgeThemeStyle: {
      backgroundColor: isDark
        ? 'rgba(37, 99, 235, 0.2)'
        : '#EFF6FF',
      borderColor: isDark
        ? 'rgba(37, 99, 235, 0.4)'
        : '#BFDBFE',
    },
    badgeTextThemeStyle: {
      color: colors['colors_badge_primary-action-bg'],
    },
    titleThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: titleFontSize,
      lineHeight: titleLineHeight,
    },
    descriptionThemeStyle: {
      color: colors['colors_text_secondary'],
      fontSize: descriptionFontSize,
      lineHeight: descriptionLineHeight,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

const webMinHeightStyle: ViewStyle =
  Platform.OS === 'web'
    ? ({ minHeight: '100vh' } as unknown as ViewStyle)
    : ({ flex: 1 } as ViewStyle);

export const featureComingSoonStyles = StyleSheet.create({
  container: {
    ...webMinHeightStyle,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  } as ViewStyle,
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  } as ViewStyle,
  card: {
    width: '100%',
    maxWidth: 520,
    padding: 36,
    alignItems: 'center',
  } as ViewStyle,
  badge: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginBottom: 16,
  } as ViewStyle,
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  } as TextStyle,
  title: {
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.4,
  } as TextStyle,
  description: {
    textAlign: 'center',
    marginBottom: 24,
    maxWidth: 420,
  } as TextStyle,
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  } as ViewStyle,
});
