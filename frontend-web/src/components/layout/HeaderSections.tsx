// src/components/layout/HeaderSections.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
} from 'react-native';
import Image from 'next/image';

import BellIcon from '@/assets/icons/bell.svg';
import GearIcon from '@/assets/icons/gear.svg';
import ProfileIcon from '@/assets/icons/profile.svg';
import StatsIcon from '@/assets/icons/stats.svg';
import ChatArrowGrowIcon from '@/assets/icons/chat-arrow-grow.svg';
import BrightnessIcon from '@/assets/icons/brightness.svg';
import MoonIcon from '@/assets/icons/moon.svg';
import ForwardIcon from '@/assets/icons/forward.svg';

import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { VDivider } from '@/components/ui/VDivider';
import { MarketCashInfo } from '@/components/market/components/MarketCashInfo';
import { AlertResponse } from '@/lib/api/alertApi';
import { TimeRange, TIME_RANGES } from '@/types/timeRange';
import { ThemeColors } from '@/theme';
import {
  appHeaderStyles as styles,
  toNextImageStyle,
} from './app-header.styles';

/* ============================================================================
 * Barre d'outils mode graphique (`chart`)
 * ========================================================================== */

export interface HeaderChartToolsProps {
  searchText: string;
  onChangeSearch: (text: string) => void;
  onSearchSubmit: () => void;
  selectedRange: TimeRange;
  isRangeMenuOpen: boolean;
  onToggleRangeMenu: () => void;
  onSelectRange: (range: TimeRange) => void;
  chartType: 'candlestick' | 'area';
  onToggleChartType?: () => void;
  isReplayMode?: boolean;
  onToggleReplayMode?: () => void;
  onOpenAlert: () => void;
  colors: ThemeColors;
  dividerColor: string;
  iconFilter: string;
}

export const HeaderChartTools: React.FC<HeaderChartToolsProps> = React.memo(
  ({
    searchText,
    onChangeSearch,
    onSearchSubmit,
    selectedRange,
    isRangeMenuOpen,
    onToggleRangeMenu,
    onSelectRange,
    chartType,
    onToggleChartType,
    isReplayMode = false,
    onToggleReplayMode,
    onOpenAlert,
    colors,
    dividerColor,
    iconFilter,
  }) => {
    const iconCssStyle = useMemo(
      () => toNextImageStyle({ filter: iconFilter }),
      [iconFilter]
    );

    const chartModeIcon = useMemo(
      () => (
        <Image
          src={chartType === 'candlestick' ? ChatArrowGrowIcon : StatsIcon}
          width={16}
          height={16}
          alt={chartType === 'candlestick' ? 'Vue Ligne' : 'Vue Bougies'}
          style={iconCssStyle}
        />
      ),
      [chartType, iconCssStyle]
    );

    const alarmIcon = useMemo(
      () => (
        <Image
          src={BellIcon}
          width={14}
          height={14}
          alt=""
          style={iconCssStyle}
        />
      ),
      [iconCssStyle]
    );

    const replayIcon = useMemo(
      () => (
        <Image
          src={ForwardIcon}
          width={14}
          height={14}
          alt=""
          style={
            isReplayMode
              ? toNextImageStyle({
                  filter: iconFilter.includes('invert(1)')
                    ? 'brightness(0)'
                    : 'brightness(0) invert(1)',
                })
              : iconCssStyle
          }
        />
      ),
      [isReplayMode, iconFilter, iconCssStyle]
    );

    return (
      <View style={styles.chartToolsGroup}>
        <View style={styles.chartSearchWrapper}>
          <SearchBar
            size="sm"
            placeholder="Ticker..."
            showClearIcon={false}
            value={searchText}
            onChangeText={onChangeSearch}
            onSubmitEditing={onSearchSubmit}
            returnKeyType="search"
          />
        </View>

        <VDivider />

        <View style={styles.rangeSelectorWrapper}>
          <Button
            label={selectedRange}
            variant="ghost"
            shape="rounded"
            size="sm"
            onPress={onToggleRangeMenu}
            accessibilityLabel={`Plage temporelle ${selectedRange}`}
            style={[
              styles.rangeButton,
              { backgroundColor: colors['colors_bg_primary'] },
            ]}
            labelStyle={styles.chipText}
          />

          {isRangeMenuOpen ? (
            <View
              style={[
                styles.rangeDropdown,
                {
                  backgroundColor: colors['colors_bg_secondary'],
                  borderColor: dividerColor,
                },
              ]}
            >
              {TIME_RANGES.map((range) => {
                const isSelected = range === selectedRange;
                return (
                  <Pressable
                    key={range}
                    onPress={() => onSelectRange(range)}
                    style={[
                      styles.rangeDropdownItem,
                      isSelected && {
                        backgroundColor: colors['colors_bg_primary'],
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rangeDropdownText,
                        {
                          color: isSelected
                            ? colors['colors_badge_primary-action-bg']
                            : colors['colors_text_primary'],
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {range}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        <VDivider />

        <Button
          leftIcon={chartModeIcon}
          variant="ghost"
          shape="rounded"
          size="sm"
          onPress={onToggleChartType}
          accessibilityLabel={
            chartType === 'candlestick'
              ? 'Passer en vue ligne'
              : 'Passer en vue bougies'
          }
          style={[
            styles.iconButton,
            { backgroundColor: colors['colors_bg_primary'] },
          ]}
        />

        <VDivider />

        <Button
          label="Alarme"
          leftIcon={alarmIcon}
          variant="ghost"
          shape="rounded"
          size="sm"
          onPress={onOpenAlert}
          accessibilityLabel="Créer une alarme de prix"
          style={[
            styles.alarmChip,
            { backgroundColor: colors['colors_bg_primary'] },
          ]}
          labelStyle={styles.chipText}
        />

        <VDivider />

        <Button
          label="Replay"
          leftIcon={replayIcon}
          variant={isReplayMode ? 'primary' : 'ghost'}
          shape="rounded"
          size="sm"
          onPress={onToggleReplayMode}
          accessibilityLabel={
            isReplayMode ? 'Désactiver le mode Replay' : 'Activer le mode Replay'
          }
          style={[
            styles.alarmChip,
            !isReplayMode && { backgroundColor: colors['colors_bg_primary'] },
          ]}
          labelStyle={styles.chipText}
        />
      </View>
    );
  }
);
HeaderChartTools.displayName = 'HeaderChartTools';

/* ============================================================================
 * Popover notifications & Modale paramètres/déconnexion
 * ========================================================================== */

interface HeaderNotificationsPopoverProps {
  notifications: AlertResponse[];
  loading: boolean;
  colors: ThemeColors;
  dividerColor: string;
  onOpenCreateAlert: () => void;
  onSelectNotification: (assetCode: string) => void;
}

const HeaderNotificationsPopover: React.FC<HeaderNotificationsPopoverProps> =
  React.memo(
    ({
      notifications,
      loading,
      colors,
      dividerColor,
      onOpenCreateAlert,
      onSelectNotification,
    }) => (
      <View
        style={[
          styles.notifDropdown,
          {
            backgroundColor: colors['colors_bg_secondary'],
            borderColor: dividerColor,
          },
        ]}
      >
        <View
          style={[
            styles.notifHeader,
            { borderBottomColor: dividerColor },
          ]}
        >
          <Text
            style={[
              styles.notifHeaderTitle,
              { color: colors['colors_text_primary'] },
            ]}
          >
            Notifications ({notifications.length})
          </Text>
          <Button
            label="+ Créer"
            variant="ghost"
            size="sm"
            onPress={onOpenCreateAlert}
            labelStyle={[
              styles.notifActionLink,
              { color: colors['colors_badge_primary-action-bg'] },
            ]}
          />
        </View>

        <ScrollView
          style={styles.notifList}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <Text
              style={[
                styles.notifEmptyText,
                { color: colors['colors_text_secondary'] },
              ]}
            >
              Chargement...
            </Text>
          ) : notifications.length === 0 ? (
            <Text
              style={[
                styles.notifEmptyText,
                { color: colors['colors_text_secondary'] },
              ]}
            >
              Aucune alerte reçue
            </Text>
          ) : (
            notifications.map((notif) => (
              <Pressable
                key={notif.id}
                style={[
                  styles.notifItem,
                  { borderBottomColor: dividerColor },
                ]}
                onPress={() => onSelectNotification(notif.assetCode)}
              >
                <View style={styles.notifItemHeader}>
                  <Text
                    style={[
                      styles.notifAsset,
                      { color: colors['colors_text_primary'] },
                    ]}
                  >
                    {notif.assetCode}
                  </Text>
                  <Text
                    style={[
                      styles.notifTagTriggered,
                      {
                        color: colors['colors_badge_down-text'],
                        backgroundColor: colors['colors_badge_down-bg'],
                      },
                    ]}
                  >
                    Déclenchée
                  </Text>
                </View>
                <Text
                  style={[
                    styles.notifDetails,
                    { color: colors['colors_text_secondary'] },
                  ]}
                >
                  Seuil {notif.triggerCondition === 'ABOVE' ? '≥' : '≤'}{' '}
                  {notif.targetPrice.toLocaleString('fr-FR', {
                    minimumFractionDigits: 2,
                  })}{' '}
                  $
                </Text>
                <Text
                  style={[
                    styles.notifDate,
                    { color: colors['colors_text_secondary'] },
                  ]}
                >
                  {new Date(notif.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      </View>
    )
  );
HeaderNotificationsPopover.displayName = 'HeaderNotificationsPopover';

interface HeaderSettingsModalProps {
  visible: boolean;
  userEmail?: string;
  isLoggingOut: boolean;
  colors: ThemeColors;
  dividerColor: string;
  onClose: () => void;
  onLogout: () => void;
}

const HeaderSettingsModal: React.FC<HeaderSettingsModalProps> = React.memo(
  ({
    visible,
    userEmail,
    isLoggingOut,
    colors,
    dividerColor,
    onClose,
    onLogout,
  }) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.settingsBackdrop} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.settingsPopoverModal,
            {
              backgroundColor: colors['colors_bg_secondary'],
              borderColor: dividerColor,
            },
          ]}
        >
          {userEmail ? (
            <View
              style={[
                styles.settingsUserRow,
                { borderBottomColor: dividerColor },
              ]}
            >
              <Text
                style={[
                  styles.settingsUserEmail,
                  { color: colors['colors_text_secondary'] },
                ]}
                numberOfLines={1}
              >
                {userEmail}
              </Text>
            </View>
          ) : null}

          <Button
            label={isLoggingOut ? 'Déconnexion...' : 'Se déconnecter'}
            variant="ghost"
            size="sm"
            loading={isLoggingOut}
            onPress={onLogout}
            style={styles.logoutActionRow}
            labelStyle={[
              styles.logoutActionText,
              { color: colors['colors_button_sell'] },
            ]}
          />
        </Pressable>
      </Pressable>
    </Modal>
  )
);
HeaderSettingsModal.displayName = 'HeaderSettingsModal';

/* ============================================================================
 * Section droite du header (`guest` / `authenticated`)
 * ========================================================================== */

export interface HeaderRightSectionProps {
  isLoading: boolean;
  isAuthenticated: boolean;
  isDark: boolean;
  userEmail?: string;
  displayedCashAmount: number | string;
  notifications: AlertResponse[];
  notifLoading: boolean;
  isNotifDropdownOpen: boolean;
  isSettingsModalOpen: boolean;
  isLoggingOut: boolean;
  isUserRoute: boolean;
  colors: ThemeColors;
  dividerColor: string;
  iconFilter: string;
  onToggleTheme: () => void;
  onOpenLogin: () => void;
  onOpenSignUp: () => void;
  onToggleNotifications: () => void;
  onOpenCreateAlert: () => void;
  onSelectNotification: (assetCode: string) => void;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  onLogout: () => void;
  onProfileClick: () => void;
}

export const HeaderRightSection: React.FC<HeaderRightSectionProps> = React.memo(
  ({
    isLoading,
    isAuthenticated,
    isDark,
    userEmail,
    displayedCashAmount,
    notifications,
    notifLoading,
    isNotifDropdownOpen,
    isSettingsModalOpen,
    isLoggingOut,
    isUserRoute,
    colors,
    dividerColor,
    iconFilter,
    onToggleTheme,
    onOpenLogin,
    onOpenSignUp,
    onToggleNotifications,
    onOpenCreateAlert,
    onSelectNotification,
    onToggleSettings,
    onCloseSettings,
    onLogout,
    onProfileClick,
  }) => {
    const iconCssStyle = useMemo(
      () => toNextImageStyle({ filter: iconFilter }),
      [iconFilter]
    );

    const themeIcon = useMemo(
      () => (
        <Image
          src={isDark ? BrightnessIcon : MoonIcon}
          width={18}
          height={18}
          alt={isDark ? 'Mode clair' : 'Mode sombre'}
          style={iconCssStyle}
        />
      ),
      [isDark, iconCssStyle]
    );

    const settingsIcon = useMemo(
      () => (
        <Image
          src={GearIcon}
          width={20}
          height={20}
          alt="Paramètres"
          style={iconCssStyle}
        />
      ),
      [iconCssStyle]
    );

    const profileIcon = useMemo(
      () => (
        <Image
          src={ProfileIcon}
          width={24}
          height={24}
          alt="Profil"
        />
      ),
      []
    );

    if (isLoading) {
      return <View style={styles.authLoadingPlaceholder} />;
    }

    if (!isAuthenticated) {
      return (
        <View style={styles.guestActionRow}>
          <Button
            leftIcon={themeIcon}
            variant="ghost"
            shape="rounded"
            size="sm"
            onPress={onToggleTheme}
            accessibilityLabel="Changer de thème"
            style={[
              styles.actionIconBtn,
              styles.themeToggleBtn,
              { backgroundColor: colors['colors_bg_primary'] },
            ]}
          />

          <Button
            label="Se connecter"
            variant="outline"
            shape="rounded"
            size="sm"
            onPress={onOpenLogin}
            style={styles.headerActionButton}
          />

          <Button
            label="Ouvrir un compte"
            variant="primary"
            shape="rounded"
            size="sm"
            onPress={onOpenSignUp}
            style={styles.headerActionButton}
          />
        </View>
      );
    }

    return (
      <View style={styles.authActionRow}>
        <MarketCashInfo label="LIQUIDITÉS" amount={displayedCashAmount} />

        <View style={styles.iconActions}>
          <Button
            leftIcon={themeIcon}
            variant="ghost"
            shape="rounded"
            size="sm"
            onPress={onToggleTheme}
            accessibilityLabel="Changer de thème"
            style={[
              styles.actionIconBtn,
              styles.themeToggleBtn,
              { backgroundColor: colors['colors_bg_primary'] },
            ]}
          />

          <View style={styles.notifWrapper}>
            <Pressable
              onPress={onToggleNotifications}
              accessibilityRole="button"
              accessibilityLabel="Alertes"
              style={styles.actionIconBtn}
            >
              <Image
                src={BellIcon}
                width={20}
                height={20}
                alt="Alertes"
                style={iconCssStyle}
              />
              {notifications.length > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            {isNotifDropdownOpen ? (
              <HeaderNotificationsPopover
                notifications={notifications}
                loading={notifLoading}
                colors={colors}
                dividerColor={dividerColor}
                onOpenCreateAlert={onOpenCreateAlert}
                onSelectNotification={onSelectNotification}
              />
            ) : null}
          </View>

          <View style={styles.settingsWrapper}>
            <Button
              leftIcon={settingsIcon}
              variant="ghost"
              shape="rounded"
              size="sm"
              onPress={onToggleSettings}
              accessibilityLabel="Paramètres"
              style={[
                styles.actionIconBtn,
                isSettingsModalOpen && {
                  backgroundColor: colors['colors_bg_primary'],
                  borderRadius: 8,
                },
              ]}
            />

            <HeaderSettingsModal
              visible={isSettingsModalOpen}
              userEmail={userEmail}
              isLoggingOut={isLoggingOut}
              colors={colors}
              dividerColor={dividerColor}
              onClose={onCloseSettings}
              onLogout={onLogout}
            />
          </View>

          <Button
            leftIcon={profileIcon}
            variant="ghost"
            shape="rounded"
            size="sm"
            onPress={onProfileClick}
            accessibilityLabel="Profil"
            style={[
              styles.actionIconBtn,
              isUserRoute && styles.activeProfileBtn,
            ]}
          />
        </View>
      </View>
    );
  }
);
HeaderRightSection.displayName = 'HeaderRightSection';
