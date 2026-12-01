// src/screens/user-screen.styles.ts
import React from 'react';
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { StaticImageData } from 'next/image';

import ProfileIcon from '@/assets/icons/profile.svg';
import BankIcon from '@/assets/icons/bank.svg';
import StatsIcon from '@/assets/icons/stats.svg';
import ChartGrowIcon from '@/assets/icons/chat-arrow-grow.svg';
import ClockIcon from '@/assets/icons/fi-rr-clock.svg';
import LockIcon from '@/assets/icons/fi-rr-lock.svg';
import KeyIcon from '@/assets/icons/fi-rr-key.svg';
import SlidersIcon from '@/assets/icons/fi-rr-settings-sliders.svg';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types, Constantes & Helpers pour UserScreen
 * ========================================================================== */

export type TabKey =
  | 'overview'
  | 'positions'
  | 'history'
  | 'security'
  | 'api_keys'
  | 'preferences';

export type IconAssetSource = StaticImageData | string;

export interface UserTabConfig {
  key: TabKey;
  label: string;
  icon: IconAssetSource;
}

export interface ResolvedUserScreenTheme {
  screenContainerStyle: ViewStyle;
  profileCardStyle: ViewStyle;
  avatarContainerStyle: ViewStyle;
  usernameTextStyle: TextStyle;
  profileSubTextStyle: TextStyle;
  memberSinceTextStyle: TextStyle;
  dashboardGridStyle: ViewStyle;
  allocationCardWrapperStyle: ViewStyle;
  allocationTitleStyle: TextStyle;
  mutedBodyTextStyle: TextStyle;
  detailButtonLabelStyle: TextStyle;
  detailButtonStyle: ViewStyle;
  tabsContainerStyle: ViewStyle;
  tabContentSectionStyle: ViewStyle;
  loaderColor: string;
  tableSectionTitleStyle: TextStyle;
  emptyContainerStyle: ViewStyle;
  emptyPlaceholderTextStyle: TextStyle;
  iconCssStyle: React.CSSProperties;
}

export const USER_PROFILE_ICON: IconAssetSource =
  ProfileIcon as unknown as IconAssetSource;
export const USER_BANK_ICON: IconAssetSource =
  BankIcon as unknown as IconAssetSource;

export const USER_SCREEN_TABS: readonly UserTabConfig[] = [
  {
    key: 'overview',
    label: 'Vue générale',
    icon: StatsIcon as unknown as IconAssetSource,
  },
  {
    key: 'positions',
    label: 'Positions ouvertes',
    icon: ChartGrowIcon as unknown as IconAssetSource,
  },
  {
    key: 'history',
    label: 'Historique des transactions',
    icon: ClockIcon as unknown as IconAssetSource,
  },
  {
    key: 'security',
    label: 'Sécurité & 2FA',
    icon: LockIcon as unknown as IconAssetSource,
  },
  {
    key: 'api_keys',
    label: 'Clé API & Webhooks',
    icon: KeyIcon as unknown as IconAssetSource,
  },
  {
    key: 'preferences',
    label: 'Préférences & Notifications',
    icon: SlidersIcon as unknown as IconAssetSource,
  },
] as const;

/** Détermine la variante d'allocation (`crypto`, `etf`, `action`) selon la catégorie. */
export function resolveAllocationVariant(
  category: string
): 'crypto' | 'etf' | 'action' {
  const normalized = category.trim().toLowerCase();
  if (normalized === 'crypto') return 'crypto';
  if (normalized === 'etf') return 'etf';
  return 'action';
}

/** Formate le solde de liquidités disponible (`0,00 $`). */
export function formatAvailableCash(balance: number | undefined): string {
  const safe =
    typeof balance === 'number' && Number.isFinite(balance) ? balance : 0;
  return `${safe.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/**
 * Résout les styles dynamiques de `UserScreen` à partir des tokens `colors`,
 * `primitives` et de l'état de thème sombre.
 */
export function resolveUserScreenTheme(params: {
  colors: ThemeColors;
  primitives: PrimitivesTokens;
  isDark: boolean;
}): ResolvedUserScreenTheme {
  const { colors, primitives, isDark } = params;

  const bgPrimary = colors['colors_bg_primary'];
  const bgSecondary = colors['colors_bg_secondary'];
  const dividerColor = colors['colors_divider_text'];
  const textPrimary = colors['colors_text_primary'];
  const textSecondary = colors['colors_text_secondary'];

  const sectionPadding =
    primitives['spacing & layout_padding & margin_space-16'] ?? 24;
  const tabsHorizontalPadding =
    primitives['spacing & layout_padding & margin_space-16'] ?? 16;
  const allocationPadding =
    primitives['spacing & layout_padding & margin_space-8'] ?? 16;
  const sectionRadius =
    primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const emptyCardRadius =
    primitives['spacing & layout_border radius_radius-lg'] ?? 16;
  const thinBorderWidth = primitives['border width_border-thin'] ?? 1;

  const smallFontSize =
    primitives['typography_font size_font-size-12'] ?? 12;
  const tabFontSize =
    primitives['typography_font size_font-size-16'] ?? 16;

  return {
    screenContainerStyle: {
      backgroundColor: bgPrimary,
    },
    profileCardStyle: {
      backgroundColor: bgSecondary,
      borderColor: dividerColor,
      padding: sectionPadding,
      borderRadius: sectionRadius,
    },
    avatarContainerStyle: {
      backgroundColor: bgPrimary,
    },
    usernameTextStyle: {
      color: textPrimary,
    },
    profileSubTextStyle: {
      color: textSecondary,
    },
    memberSinceTextStyle: {
      color: textSecondary,
      fontSize: smallFontSize,
    },
    dashboardGridStyle: {
      backgroundColor: bgSecondary,
      padding: sectionPadding,
      borderRadius: sectionRadius,
    },
    allocationCardWrapperStyle: {
      backgroundColor: bgSecondary,
      borderColor: dividerColor,
      borderRadius: sectionRadius,
      borderWidth: thinBorderWidth,
      padding: allocationPadding,
    },
    allocationTitleStyle: {
      color: textPrimary,
    },
    mutedBodyTextStyle: {
      color: textSecondary,
      fontSize: 13,
      paddingVertical: 12,
    },
    detailButtonLabelStyle: {
      color: textPrimary,
      fontWeight: '600',
    },
    detailButtonStyle: {
      borderColor: colors['colors_button_outline-border'],
      backgroundColor: colors['colors_button_ghost'],
    },
    tabsContainerStyle: {
      backgroundColor: bgSecondary,
      paddingHorizontal: tabsHorizontalPadding,
      borderRadius: sectionRadius,
    },
    tabContentSectionStyle: {
      backgroundColor: bgSecondary,
      padding: sectionPadding,
      borderRadius: sectionRadius,
    },
    loaderColor: colors['colors_badge_primary-action-bg'],
    tableSectionTitleStyle: {
      color: textPrimary,
      fontSize: tabFontSize,
    },
    emptyContainerStyle: {
      backgroundColor: bgSecondary,
      borderColor: dividerColor,
      borderRadius: emptyCardRadius,
      borderWidth: thinBorderWidth,
    },
    emptyPlaceholderTextStyle: {
      color: textSecondary,
      fontSize: 14,
    },
    iconCssStyle: {
      filter: isDark ? 'brightness(0) invert(1)' : 'brightness(0)',
    } as React.CSSProperties,
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const userScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
  } as ViewStyle,
  contentContainer: {
    paddingVertical: 4,
    alignItems: 'center',
    flexGrow: 1,
  } as ViewStyle,
  maxWidthWrapper: {
    width: '100%',
    flex: 1,
    gap: 4,
  } as ViewStyle,
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  } as ViewStyle,
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  profileDetails: {
    gap: 3,
  } as ViewStyle,
  usernameText: {
    fontWeight: '800',
    letterSpacing: -0.3,
  } as TextStyle,
  profileSubText: {
    fontWeight: '500',
  } as TextStyle,
  memberSinceText: {
    fontWeight: '400',
  } as TextStyle,
  dashboardGrid: {
    flexDirection: 'row',
    gap: 16,
    minHeight: 460,
  } as ViewStyle,
  allocationCardWrapper: {
    flex: 1.1,
    justifyContent: 'space-between',
    gap: 14,
  } as ViewStyle,
  allocationTitle: {
    fontWeight: '700',
  } as TextStyle,
  allocationCardsList: {
    gap: 10,
  } as ViewStyle,
  detailButton: {
    marginTop: 6,
  } as ViewStyle,
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  } as ViewStyle,
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 4,
  } as ViewStyle,
  tabLabel: {} as TextStyle,
  tabContentSection: {
    gap: 16,
    flex: 1,
  } as ViewStyle,
  loaderSpacing: {
    marginVertical: 48,
  } as ViewStyle,
  tableSectionTitle: {
    fontWeight: '700',
    marginBottom: 12,
  } as TextStyle,
  emptyContainer: {
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
});
