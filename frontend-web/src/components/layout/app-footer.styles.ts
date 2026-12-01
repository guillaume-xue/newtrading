// components/layout/app-footer.styles.ts
import type React from 'react';
import {
  ImageStyle,
  StyleProp,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Données de navigation du footer
 * ========================================================================== */

export interface FooterLink {
  label: string;
  href?: string;
  onPress?: () => void;
}

export interface FooterColumn {
  title: string;
  category: string;
  links: FooterLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'MARCHÉS & OUTILS',
    category: 'MARCHÉS',
    links: [
      { label: 'Actions & Indices' },
      { label: 'Cryptomonnaies' },
      { label: 'Forex & Matières premières' },
      { label: 'Graphiques interactifs (OHLCV)' },
      { label: 'Outils de tracé & Annotations' },
      { label: 'Screener d’actifs' },
    ],
  },
  {
    title: 'SIMULATION & TRADING',
    category: 'PAPER TRADING',
    links: [
      { label: 'Portefeuille virtuel' },
      { label: 'Passage d’ordres simulés' },
      { label: 'Positions Long / Short' },
      { label: 'Gestion des alertes de prix' },
      { label: 'Historique des transactions' },
    ],
  },
  {
    title: 'RESSOURCES & DÉVELOPPEURS',
    category: 'RESSOURCES',
    links: [
      { label: 'Documentation API REST' },
      { label: 'Académie & Guides de trading' },
      { label: 'Statut du système (WebSockets : Opérationnels)' },
      { label: 'Centre d’aide & Support' },
      { label: 'Notes de mise à jour (Changelog)' },
    ],
  },
  {
    title: 'LÉGAL & CONFORMITÉ',
    category: 'LÉGAL',
    links: [
      { label: 'Conditions Générales d’Utilisation (CGU)' },
      { label: 'Politique de Confidentialité' },
      { label: 'Gestion des Cookies' },
      { label: 'Sécurité des données & Chiffrement' },
      { label: 'Mentions Légales' },
    ],
  },
];

/* ============================================================================
 * Helpers de style & résolution de thème
 * ========================================================================== */

export interface ResolvedAppFooterThemeStyle {
  footerThemeStyle: ViewStyle;
  innerContainerThemeStyle: ViewStyle;
  logoImageStyle: ImageStyle;
  brandTitleThemeStyle: TextStyle;
  brandDescriptionThemeStyle: TextStyle;
  statusLineThemeStyle: TextStyle;
  statusHighlightStyle: TextStyle;
  versionTextThemeStyle: TextStyle;
  columnTitleThemeStyle: TextStyle;
  categorySubtitleThemeStyle: TextStyle;
  linkTextThemeStyle: TextStyle;
  dividerSectionThemeStyle: ViewStyle;
  disclaimerTextThemeStyle: TextStyle;
  copyrightTextThemeStyle: TextStyle;
  metaTextThemeStyle: TextStyle;
  metaValueStyle: TextStyle;
  metaSeparatorThemeStyle: TextStyle;
}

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
 * Résout l'ensemble des styles dynamiques du footer à partir du thème actif
 * (`colors`, `primitives`, `isDark`).
 */
export function resolveAppFooterThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens,
  isDark: boolean
): ResolvedAppFooterThemeStyle {
  const borderColor = colors['colors_divider_text'];
  const textPrimary = colors['colors_text_primary'];
  const textMuted = colors['colors_text_secondary'];
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;

  const fontSize18 =
    primitives['typography_font size_font-size-18'] ?? 18;
  const fontSize14 =
    primitives['typography_font size_font-size-14'] ?? 14;
  const fontSize13 =
    primitives['typography_font size_font-size-13'] ?? 13;
  const fontSize12 =
    primitives['typography_font size_font-size-12'] ?? 12;

  const footerPadding =
    primitives['spacing & layout_padding & margin_space-16'] ?? 64;
  const innerGap =
    primitives['spacing & layout_padding & margin_space-8'] ?? 24;

  const logoFilter = isDark ? 'brightness(0) invert(1)' : 'brightness(0)';

  return {
    footerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderTopColor: borderColor,
      borderTopWidth: thinBorderWidth,
      padding: footerPadding,
    },
    innerContainerThemeStyle: {
      gap: innerGap,
    },
    logoImageStyle: {
      filter: logoFilter,
    } as ImageStyle,
    brandTitleThemeStyle: {
      color: textPrimary,
      fontSize: fontSize18,
    },
    brandDescriptionThemeStyle: {
      color: textMuted,
      fontSize: fontSize14,
    },
    statusLineThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    statusHighlightStyle: {
      color: textPrimary,
      fontWeight: '600',
    },
    versionTextThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    columnTitleThemeStyle: {
      color: textPrimary,
      fontSize: fontSize14,
    },
    categorySubtitleThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    linkTextThemeStyle: {
      color: textMuted,
      fontSize: fontSize13,
    },
    dividerSectionThemeStyle: {
      borderTopColor: borderColor,
      borderTopWidth: thinBorderWidth,
    },
    disclaimerTextThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    copyrightTextThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    metaTextThemeStyle: {
      color: textMuted,
      fontSize: fontSize12,
    },
    metaValueStyle: {
      color: textPrimary,
      fontWeight: '500',
    },
    metaSeparatorThemeStyle: {
      color: textMuted,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const appFooterStyles = StyleSheet.create({
  footer: {
    width: '100%',
  } as ViewStyle,
  innerContainer: {
    width: '100%',
    marginHorizontal: 'auto',
  } as ViewStyle,
  topSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 32,
  } as ViewStyle,
  brandColumn: {
    width: 260,
    gap: 12,
  } as ViewStyle,
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  brandTitle: {
    fontWeight: '800',
    letterSpacing: -0.4,
  } as TextStyle,
  brandDescription: {
    lineHeight: 18,
  } as TextStyle,
  statusLine: {
    lineHeight: 18,
  } as TextStyle,
  versionText: {
    fontWeight: '600',
    marginTop: 4,
  } as TextStyle,
  columnsContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 24,
    minWidth: 600,
  } as ViewStyle,
  linkColumn: {
    width: 256,
    gap: 6,
  } as ViewStyle,
  columnTitle: {
    fontWeight: '800',
    letterSpacing: -0.2,
  } as TextStyle,
  categorySubtitle: {
    fontWeight: '700',
    letterSpacing: 0.2,
    marginBottom: 4,
  } as TextStyle,
  linksList: {
    gap: 8,
  } as ViewStyle,
  linkPressable: {
    paddingVertical: 2,
  } as ViewStyle,
  linkText: {
    lineHeight: 18,
  } as TextStyle,
  disclaimerSection: {
    paddingTop: 16,
  } as ViewStyle,
  disclaimerText: {
    lineHeight: 18,
  } as TextStyle,
  bottomSection: {
    paddingTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  } as ViewStyle,
  copyrightText: {} as TextStyle,
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  metaText: {} as TextStyle,
  metaSeparator: {
    opacity: 0.5,
  } as TextStyle,
});
