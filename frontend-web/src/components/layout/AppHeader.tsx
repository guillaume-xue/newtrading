// src/components/layout/AppHeader.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';

import LogoSvg from '@/assets/icons/Logo.svg';
import { SearchBar } from '@/components/ui/SearchBar';
import { CreateAlertModal } from '@/components/market/components/CreateAlertModal';
import { LoginModal } from '@/components/auth/LoginModal';
import { SignUpModal } from '@/components/auth/SignUpModal';
import { useAuthStore } from '@/lib/stores/useAuthStore';
import { StreamStatus } from '@/hooks/useMarketStream';
import { useAppTheme } from '@/theme/ThemeContext';
import { TimeRange } from '@/types/timeRange';
import {
  DEFAULT_NAV_ITEMS,
  HeaderVariant,
  NavItem,
  appHeaderStyles as styles,
  resolveHeaderDividerColor,
  resolveStreamStatusColor,
  toNextImageStyle,
} from './app-header.styles';
import { HeaderChartTools, HeaderRightSection } from './HeaderSections';
import { useHeaderSessionData } from './useHeaderSessionData';

export type { HeaderVariant, NavItem } from './app-header.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AppHeaderProps {
  variant?: HeaderVariant;
  activeNavId?: string;
  onSelectNav?: (id: string) => void;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  cashAmount?: number | string;
  assetCode?: string;
  currentPrice?: number;
  defaultRange?: TimeRange;
  onSelectRange?: (range: TimeRange) => void;
  chartType?: 'candlestick' | 'area';
  onToggleChartType?: () => void;
  isReplayMode?: boolean;
  onToggleReplayMode?: () => void;
  onLoginPress?: () => void;
  onRegisterPress?: () => void;
  onNotificationsPress?: () => void;
  onSettingsPress?: () => void;
  onProfilePress?: () => void;
  onAlertPress?: () => void;
  streamStatus?: StreamStatus;
  style?: StyleProp<ViewStyle>;
}

function resolveActiveNavId(
  activeNavId: string | undefined,
  pathname: string | null
): string | null {
  if (activeNavId) return activeNavId;
  if (pathname === '/options') return 'options';
  if (pathname === '/news') return 'news';
  if (pathname === '/screener') return 'screener';
  if (pathname?.startsWith('/trade')) return 'trade';
  if (pathname?.startsWith('/user')) return 'user';
  if (pathname === '/') return 'markets';
  return null;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * En-tête applicatif principal de NewTrading : navigation globale, recherche,
 * outils de graphique (`chart`), liquidités, alertes et session utilisateur.
 */
export const AppHeader: React.FC<AppHeaderProps> = React.memo(
  ({
    variant,
    activeNavId,
    onSelectNav,
    searchValue,
    onSearchChange,
    cashAmount,
    assetCode = 'AAPL',
    currentPrice,
    onSelectRange,
    defaultRange = 'ALL',
    chartType = 'candlestick',
    onToggleChartType,
    isReplayMode = false,
    onToggleReplayMode,
    onLoginPress,
    onRegisterPress,
    onNotificationsPress,
    onSettingsPress,
    onProfilePress,
    onAlertPress,
    streamStatus,
    style,
  }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { theme, toggleTheme } = useAppTheme();
    const { colors, isDark } = theme;
    const { user, isAuthenticated, isLoading, logout } = useAuthStore();

    const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);
    const [isRangeMenuOpen, setIsRangeMenuOpen] = useState(false);
    const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [internalSearch, setInternalSearch] = useState(searchValue ?? '');
    const [selectedRange, setSelectedRange] = useState<TimeRange>(defaultRange);

    useEffect(() => {
      setSelectedRange(defaultRange);
    }, [defaultRange]);

    const {
      displayedCashAmount,
      notifications,
      notifLoading,
      fetchLiveBalance,
      fetchTriggeredAlerts,
      resetSessionData,
    } = useHeaderSessionData({
      isAuthenticated,
      fallbackCashAmount: cashAmount,
    });

    const computedVariant = useMemo<HeaderVariant>(() => {
      if (variant) return variant;
      return isAuthenticated ? 'authenticated' : 'guest';
    }, [variant, isAuthenticated]);

    const currentNavId = useMemo(
      () => resolveActiveNavId(activeNavId, pathname),
      [activeNavId, pathname]
    );

    const activeSearchText = searchValue ?? internalSearch;

    const handleSearchChange = useCallback(
      (val: string) => {
        setInternalSearch(val);
        onSearchChange?.(val);
      },
      [onSearchChange]
    );

    const handleSearchSubmit = useCallback(() => {
      const term = activeSearchText.trim();
      if (!term) return;
      router.push(`/trade?symbol=${encodeURIComponent(term.toUpperCase())}`);
    }, [activeSearchText, router]);

    const handleNavPress = useCallback(
      (item: NavItem) => {
        if (onSelectNav) {
          onSelectNav(item.id);
        } else {
          router.push(item.href);
        }
      },
      [onSelectNav, router]
    );

    const handleOpenAlert = useCallback(() => {
      if (!isAuthenticated) {
        setIsLoginModalOpen(true);
        return;
      }
      setIsNotifDropdownOpen(false);
      setIsAlertModalOpen(true);
      onAlertPress?.();
    }, [isAuthenticated, onAlertPress]);

    const handleToggleNotifications = useCallback(() => {
      if (onNotificationsPress) {
        onNotificationsPress();
        return;
      }
      setIsNotifDropdownOpen((prev) => {
        const nextOpen = !prev;
        if (nextOpen) {
          void fetchTriggeredAlerts();
        }
        return nextOpen;
      });
    }, [onNotificationsPress, fetchTriggeredAlerts]);

    const handleSelectNotification = useCallback(
      (targetAsset: string) => {
        setIsNotifDropdownOpen(false);
        router.push(`/trade?symbol=${encodeURIComponent(targetAsset)}`);
      },
      [router]
    );

    const handleToggleSettings = useCallback(() => {
      setIsNotifDropdownOpen(false);
      setIsSettingsModalOpen((prev) => !prev);
      onSettingsPress?.();
    }, [onSettingsPress]);

    const handleLogoutConfirm = useCallback(async () => {
      if (isLoggingOut) return;
      setIsLoggingOut(true);
      try {
        await logout();
        resetSessionData();
        setIsSettingsModalOpen(false);
        router.push('/');
      } finally {
        setIsLoggingOut(false);
      }
    }, [isLoggingOut, logout, resetSessionData, router]);

    const handleSelectTimeRange = useCallback(
      (range: TimeRange) => {
        onSelectRange?.(range);
        setSelectedRange(range);
        setIsRangeMenuOpen(false);
      },
      [onSelectRange]
    );

    const handleOpenLogin = useCallback(() => {
      if (onLoginPress) onLoginPress();
      else setIsLoginModalOpen(true);
    }, [onLoginPress]);

    const handleOpenSignUp = useCallback(() => {
      if (onRegisterPress) onRegisterPress();
      else setIsSignUpModalOpen(true);
    }, [onRegisterPress]);

    const handleProfileClick = useCallback(() => {
      if (onProfilePress) onProfilePress();
      else if (isAuthenticated) router.push('/user');
      else if (onLoginPress) onLoginPress();
      else setIsLoginModalOpen(true);
    }, [onProfilePress, isAuthenticated, router, onLoginPress]);

    const networkStatusColor = useMemo(
      () => resolveStreamStatusColor(streamStatus),
      [streamStatus]
    );

    const iconFilter = useMemo(
      () => (isDark ? 'brightness(0) invert(1)' : 'brightness(0)'),
      [isDark]
    );

    const logoCssStyle = useMemo(
      () =>
        toNextImageStyle({
          filter: isDark ? 'brightness(0) invert(1)' : 'none',
        }),
      [isDark]
    );

    const dividerColor = useMemo(
      () => resolveHeaderDividerColor(colors, isDark),
      [colors, isDark]
    );

    const isChartVariant = computedVariant === 'chart';

    return (
      <>
        {streamStatus && streamStatus !== 'CONNECTED' ? (
          <View style={styles.reconnectBanner}>
            <View
              style={[
                styles.networkDot,
                { backgroundColor: networkStatusColor },
              ]}
            />
            <Text style={styles.reconnectText}>
              {streamStatus === 'CONNECTING'
                ? 'Reconnexion au flux de marché en cours...'
                : 'Flux temps réel déconnecté. Tentative de rétablissement...'}
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.headerContainer,
            {
              backgroundColor: colors['colors_bg_secondary'],
              borderBottomColor: dividerColor,
            },
            style,
          ]}
        >
          <View style={styles.leftGroup}>
            <Pressable
              onPress={() => router.push('/')}
              accessibilityRole="link"
              accessibilityLabel="Accueil NewTrading"
              style={styles.logoRow}
            >
              <Image
                src={LogoSvg}
                width={32}
                height={32}
                alt="NewTrading"
                priority
                style={logoCssStyle}
              />
              {!isChartVariant ? (
                <Text
                  style={[
                    styles.brandTitle,
                    { color: colors['colors_text_primary'] },
                  ]}
                >
                  NewTrading
                </Text>
              ) : null}
              {streamStatus ? (
                <View
                  style={[
                    styles.networkStatusIndicator,
                    { backgroundColor: networkStatusColor },
                  ]}
                />
              ) : null}
            </Pressable>

            {!isChartVariant ? (
              <View style={styles.navRow}>
                {DEFAULT_NAV_ITEMS.map((item) => {
                  const isActive = item.id === currentNavId;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => handleNavPress(item)}
                      accessibilityRole="link"
                      accessibilityState={{ selected: isActive }}
                      style={[
                        styles.navItem,
                        isActive && {
                          backgroundColor: colors['colors_bg_primary'],
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.navText,
                          isActive
                            ? styles.navTextActive
                            : styles.navTextInactive,
                          { color: colors['colors_text_primary'] },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <HeaderChartTools
                searchText={activeSearchText}
                onChangeSearch={handleSearchChange}
                onSearchSubmit={handleSearchSubmit}
                selectedRange={selectedRange}
                isRangeMenuOpen={isRangeMenuOpen}
                onToggleRangeMenu={() => setIsRangeMenuOpen((prev) => !prev)}
                onSelectRange={handleSelectTimeRange}
                chartType={chartType}
                onToggleChartType={onToggleChartType}
                isReplayMode={isReplayMode}
                onToggleReplayMode={onToggleReplayMode}
                onOpenAlert={handleOpenAlert}
                colors={colors}
                dividerColor={dividerColor}
                iconFilter={iconFilter}
              />
            )}
          </View>

          {!isChartVariant ? (
            <View style={styles.centerSearchWrapper}>
              <SearchBar
                size="md"
                placeholder="Rechercher..."
                value={activeSearchText}
                onChangeText={handleSearchChange}
                onSubmitEditing={handleSearchSubmit}
                returnKeyType="search"
              />
            </View>
          ) : null}

          <View style={styles.rightGroup}>
            <HeaderRightSection
              isLoading={isLoading}
              isAuthenticated={isAuthenticated}
              isDark={isDark}
              userEmail={user?.email}
              displayedCashAmount={displayedCashAmount}
              notifications={notifications}
              notifLoading={notifLoading}
              isNotifDropdownOpen={isNotifDropdownOpen}
              isSettingsModalOpen={isSettingsModalOpen}
              isLoggingOut={isLoggingOut}
              isUserRoute={Boolean(pathname?.startsWith('/user'))}
              colors={colors}
              dividerColor={dividerColor}
              iconFilter={iconFilter}
              onToggleTheme={toggleTheme}
              onOpenLogin={handleOpenLogin}
              onOpenSignUp={handleOpenSignUp}
              onToggleNotifications={handleToggleNotifications}
              onOpenCreateAlert={handleOpenAlert}
              onSelectNotification={handleSelectNotification}
              onToggleSettings={handleToggleSettings}
              onCloseSettings={() => setIsSettingsModalOpen(false)}
              onLogout={handleLogoutConfirm}
              onProfileClick={handleProfileClick}
            />
          </View>
        </View>

        <CreateAlertModal
          isOpen={isAlertModalOpen}
          onClose={() => setIsAlertModalOpen(false)}
          assetCode={assetCode}
          currentPrice={currentPrice}
          onAlertCreated={fetchTriggeredAlerts}
        />

        <LoginModal
          visible={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSuccess={() => {
            setIsLoginModalOpen(false);
            void fetchLiveBalance();
          }}
          onNavigateToSignUp={() => {
            setIsLoginModalOpen(false);
            setIsSignUpModalOpen(true);
          }}
        />

        <SignUpModal
          visible={isSignUpModalOpen}
          onClose={() => setIsSignUpModalOpen(false)}
          onSuccess={() => {
            setIsSignUpModalOpen(false);
            void fetchLiveBalance();
          }}
          onNavigateToLogin={() => {
            setIsSignUpModalOpen(false);
            setIsLoginModalOpen(true);
          }}
        />
      </>
    );
  }
);
AppHeader.displayName = 'AppHeader';

export default AppHeader;
