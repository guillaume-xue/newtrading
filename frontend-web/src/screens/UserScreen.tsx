// src/screens/UserScreen.tsx
'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleProp,
  TextStyle,
} from 'react-native';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { useAuthStore } from '@/lib/stores/useAuthStore';
import {
  tradeApi,
  PnLData,
  TransactionResponse,
  EquityPoint,
} from '@/lib/api/tradeApi';
import { alertApi, AlertResponse } from '@/lib/api/alertApi';

import { PortfolioEquityChart } from '@/components/portfolio/components/PortfolioEquityChart';
import { AssetAllocationCard } from '@/components/portfolio/components/AssetAllocationCard';
import { PortfolioTable } from '@/components/portfolio/components/tables/PortfolioTable';
import { PortfolioPositionRow } from '@/components/portfolio/components/tables/PortfolioPositionRow';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ResolvedUserScreenTheme,
  TabKey,
  USER_BANK_ICON,
  USER_PROFILE_ICON,
  USER_SCREEN_TABS,
  UserTabConfig,
  formatAvailableCash,
  resolveAllocationVariant,
  resolveUserScreenTheme,
  userScreenStyles as styles,
} from './user-screen.styles';

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface UserProfileHeaderProps {
  username: string;
  accountId: string;
  formattedBalance: string;
  themed: ResolvedUserScreenTheme;
}

/** Carte supérieure présentant l'identité du compte, la devise et les liquidités. */
const UserProfileHeader: React.FC<UserProfileHeaderProps> = React.memo(
  ({ username, accountId, formattedBalance, themed }) => (
    <View style={[styles.profileCard, themed.profileCardStyle]}>
      <View style={styles.profileLeft}>
        <View style={[styles.avatarContainer, themed.avatarContainerStyle]}>
          <Image
            src={USER_PROFILE_ICON}
            width={58}
            height={58}
            alt="Avatar"
          />
        </View>
        <View style={styles.profileDetails}>
          <Text
            style={[styles.usernameText, themed.usernameTextStyle]}
            numberOfLines={1}
          >
            {username}
          </Text>
          <Text
            style={[styles.profileSubText, themed.profileSubTextStyle]}
            numberOfLines={1}
          >
            Compte : #{accountId} &bull; Devise : USD ($)
          </Text>
          <Text
            style={[styles.memberSinceText, themed.memberSinceTextStyle]}
            numberOfLines={1}
          >
            Liquidités disponibles : {formattedBalance}
          </Text>
        </View>
      </View>
    </View>
  )
);
UserProfileHeader.displayName = 'UserProfileHeader';

interface UserAllocationSidebarProps {
  allocations: NonNullable<PnLData['allocations']>;
  themed: ResolvedUserScreenTheme;
  onViewHistory: () => void;
}

/** Panneau latéral d'allocation par catégorie et accès à l'historique. */
const UserAllocationSidebar: React.FC<UserAllocationSidebarProps> = React.memo(
  ({ allocations, themed, onViewHistory }) => (
    <View
      style={[
        styles.allocationCardWrapper,
        themed.allocationCardWrapperStyle,
      ]}
    >
      <Text style={[styles.allocationTitle, themed.allocationTitleStyle]}>
        Allocation des Actifs
      </Text>

      <View style={styles.allocationCardsList}>
        {allocations.length === 0 ? (
          <Text style={themed.mutedBodyTextStyle}>
            100 % Liquidités (Aucune position ouverte)
          </Text>
        ) : (
          allocations.map((alloc) => (
            <AssetAllocationCard
              key={alloc.category}
              variant={resolveAllocationVariant(alloc.category)}
              label={alloc.category}
              percentage={alloc.percentage}
              amount={alloc.amount}
            />
          ))
        )}
      </View>

      <Button
        label="Voir les ordres"
        variant="outline"
        shape="rounded"
        size="md"
        onPress={onViewHistory}
        labelStyle={themed.detailButtonLabelStyle}
        style={[styles.detailButton, themed.detailButtonStyle]}
      />
    </View>
  )
);
UserAllocationSidebar.displayName = 'UserAllocationSidebar';

interface UserTabButtonProps {
  tab: UserTabConfig;
  isActive: boolean;
  themed: ResolvedUserScreenTheme;
  onSelectTab: (tabKey: TabKey) => void;
}

/** Onglet de navigation individuel dans la barre d'onglets du portefeuille. */
const UserTabButton: React.FC<UserTabButtonProps> = React.memo(
  ({ tab, isActive, themed, onSelectTab }) => {
    const handlePress = useCallback(() => {
      onSelectTab(tab.key);
    }, [onSelectTab, tab.key]);

    const activeIndicatorStyle = useMemo(
      () =>
        isActive
          ? {
              borderBottomColor: themed.usernameTextStyle.color,
              borderBottomWidth: 2,
            }
          : undefined,
      [isActive, themed.usernameTextStyle.color]
    );

    const iconStyle = useMemo(
      () =>
        ({
          ...themed.iconCssStyle,
          opacity: isActive ? 1 : 0.5,
        }) as React.CSSProperties,
      [themed.iconCssStyle, isActive]
    );

    const labelStyle: StyleProp<TextStyle> = useMemo(
      () => ({
        color: isActive
          ? themed.usernameTextStyle.color
          : themed.profileSubTextStyle.color,
        fontWeight: isActive ? '700' : '500',
        fontSize: themed.tableSectionTitleStyle.fontSize,
      }),
      [
        isActive,
        themed.usernameTextStyle.color,
        themed.profileSubTextStyle.color,
        themed.tableSectionTitleStyle.fontSize,
      ]
    );

    return (
      <Pressable
        onPress={handlePress}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        style={[styles.tabItem, activeIndicatorStyle]}
      >
        <Image
          src={tab.icon}
          width={20}
          height={20}
          alt={tab.label}
          style={iconStyle}
        />
        <Text style={[styles.tabLabel, labelStyle]} numberOfLines={1}>
          {tab.label}
        </Text>
      </Pressable>
    );
  }
);
UserTabButton.displayName = 'UserTabButton';

interface UserPositionsTabContentProps {
  positions: NonNullable<PnLData['positions']>;
  themed: ResolvedUserScreenTheme;
  onNavigateTrade: (symbol: string) => void;
}

/** Contenu des onglets `positions` et `overview` (positions ouvertes). */
const UserPositionsTabContent: React.FC<UserPositionsTabContentProps> =
  React.memo(({ positions, themed, onNavigateTrade }) => {
    const assetIconElement = useMemo(
      () => (
        <Image
          src={USER_BANK_ICON}
          width={18}
          height={18}
          alt="Actif"
          style={themed.iconCssStyle}
        />
      ),
      [themed.iconCssStyle]
    );

    return (
      <View>
        <Text style={[styles.tableSectionTitle, themed.tableSectionTitleStyle]}>
          Positions Ouvertes ({positions.length})
        </Text>

        {positions.length === 0 ? (
          <View style={[styles.emptyContainer, themed.emptyContainerStyle]}>
            <Text style={themed.profileSubTextStyle}>
              Aucune position ouverte actuellement. Passe un ordre sur la page
              Trade pour constituer ton portefeuille.
            </Text>
          </View>
        ) : (
          <PortfolioTable>
            {positions.map((pos) => (
              <PortfolioPositionRow
                key={pos.assetCode}
                countryOrCategory={pos.category}
                name={pos.assetCode}
                icon={assetIconElement}
                averagePrice={pos.averagePrice}
                currentPrice={pos.currentPrice}
                valuation={pos.valuation}
                quantity={pos.quantity}
                quantityUnit="Unités"
                unrealizedPnLAmount={pos.unrealizedPnL}
                unrealizedPnLPercent={pos.unrealizedPnLPercentage}
                onManagePress={() => onNavigateTrade(pos.assetCode)}
              />
            ))}
          </PortfolioTable>
        )}
      </View>
    );
  });
UserPositionsTabContent.displayName = 'UserPositionsTabContent';

interface UserHistoryTabContentProps {
  history: TransactionResponse[];
  themed: ResolvedUserScreenTheme;
  onNavigateTrade: (symbol: string) => void;
}

/** Contenu de l'onglet `history` (historique des transactions). */
const UserHistoryTabContent: React.FC<UserHistoryTabContentProps> = React.memo(
  ({ history, themed, onNavigateTrade }) => (
    <View>
      <Text style={[styles.tableSectionTitle, themed.tableSectionTitleStyle]}>
        Historique des Transactions ({history.length})
      </Text>

      {history.length === 0 ? (
        <View style={[styles.emptyContainer, themed.emptyContainerStyle]}>
          <Text style={themed.profileSubTextStyle}>
            Aucune transaction enregistrée.
          </Text>
        </View>
      ) : (
        <PortfolioTable>
          {history.map((tx) => (
            <PortfolioPositionRow
              key={tx.id}
              countryOrCategory={tx.orderDirection === 'BUY' ? 'ACHAT' : 'VENTE'}
              name={tx.assetCode}
              averagePrice={tx.executionPrice}
              currentPrice={tx.executionPrice}
              valuation={tx.totalAmount || tx.executionPrice * tx.quantity}
              quantity={tx.quantity}
              quantityUnit="Unités"
              unrealizedPnLAmount={0}
              unrealizedPnLPercent={0}
              onManagePress={() => onNavigateTrade(tx.assetCode)}
            />
          ))}
        </PortfolioTable>
      )}
    </View>
  )
);
UserHistoryTabContent.displayName = 'UserHistoryTabContent';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Écran utilisateur (`/user`) regroupant le profil, la courbe d'équité,
 * l'allocation par catégorie, les onglets de navigation et les tableaux de
 * positions / transactions.
 */
export const UserScreen: React.FC = React.memo(() => {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { colors, primitives, isDark } = theme;
  const { user } = useAuthStore();

  const [activeTab, setActiveTab] = useState<TabKey>('positions');
  const [pnlData, setPnlData] = useState<PnLData | null>(null);
  const [history, setHistory] = useState<TransactionResponse[]>([]);
  const [, setAlerts] = useState<AlertResponse[]>([]);
  const [equityData, setEquityData] = useState<EquityPoint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function loadUserData() {
      try {
        setIsLoading(true);
        const [pnlRes, historyRes, alertsRes, equityRes] =
          await Promise.allSettled([
            tradeApi.getPnL(),
            tradeApi.getOrderHistory(0, 50),
            alertApi.getAlerts(),
            tradeApi.getEquityHistory(),
          ]);

        if (!active) return;

        if (pnlRes.status === 'fulfilled') setPnlData(pnlRes.value);
        if (historyRes.status === 'fulfilled') {
          setHistory(historyRes.value.content);
        }
        if (alertsRes.status === 'fulfilled') setAlerts(alertsRes.value);
        if (equityRes.status === 'fulfilled') setEquityData(equityRes.value);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    const initialTimer = setTimeout(() => {
      void loadUserData();
    }, 0);

    return () => {
      active = false;
      clearTimeout(initialTimer);
    };
  }, []);

  const themed = useMemo(
    () => resolveUserScreenTheme({ colors, primitives, isDark }),
    [colors, primitives, isDark]
  );

  const totalValue = pnlData?.totalPortfolioValue ?? 100000;
  const totalPnL = pnlData?.totalUnrealizedPnL ?? 0;
  const totalPnLPercent = pnlData?.totalPnLPercentage ?? 0;
  const positions = pnlData?.positions ?? [];
  const allocations = pnlData?.allocations ?? [];

  const username = user?.email?.split('@')[0] || 'Trader';
  const accountId = user?.id ? user.id.slice(0, 8).toUpperCase() : 'PORTFOLIO';
  const formattedBalance = useMemo(
    () => formatAvailableCash(pnlData?.currentBalance),
    [pnlData?.currentBalance]
  );

  const handleViewHistory = useCallback(() => {
    setActiveTab('history');
  }, []);

  const handleNavigateTrade = useCallback(
    (symbol: string) => {
      router.push(`/trade?symbol=${encodeURIComponent(symbol)}`);
    },
    [router]
  );

  const activeTabLabel = useMemo(
    () => USER_SCREEN_TABS.find((t) => t.key === activeTab)?.label ?? '',
    [activeTab]
  );

  const renderTabBody = () => {
    if (isLoading) {
      return (
        <ActivityIndicator
          size="large"
          color={themed.loaderColor}
          style={styles.loaderSpacing}
        />
      );
    }

    if (activeTab === 'positions' || activeTab === 'overview') {
      return (
        <UserPositionsTabContent
          positions={positions}
          themed={themed}
          onNavigateTrade={handleNavigateTrade}
        />
      );
    }

    if (activeTab === 'history') {
      return (
        <UserHistoryTabContent
          history={history}
          themed={themed}
          onNavigateTrade={handleNavigateTrade}
        />
      );
    }

    return (
      <View style={[styles.emptyContainer, themed.emptyContainerStyle]}>
        <Text style={themed.emptyPlaceholderTextStyle}>
          Module « {activeTabLabel} » disponible prochainement.
        </Text>
      </View>
    );
  };

  return (
    <ScrollView
      style={[styles.container, themed.screenContainerStyle]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.maxWidthWrapper}>
        <UserProfileHeader
          username={username}
          accountId={accountId}
          formattedBalance={formattedBalance}
          themed={themed}
        />

        <View style={[styles.dashboardGrid, themed.dashboardGridStyle]}>
          <PortfolioEquityChart
            totalValue={totalValue}
            totalPnL={totalPnL}
            totalPnLPercent={totalPnLPercent}
            equityData={equityData}
            height={380}
          />

          <UserAllocationSidebar
            allocations={allocations}
            themed={themed}
            onViewHistory={handleViewHistory}
          />
        </View>

        <View style={[styles.tabsContainer, themed.tabsContainerStyle]}>
          {USER_SCREEN_TABS.map((tab) => (
            <UserTabButton
              key={tab.key}
              tab={tab}
              isActive={activeTab === tab.key}
              themed={themed}
              onSelectTab={setActiveTab}
            />
          ))}
        </View>

        <View style={[styles.tabContentSection, themed.tabContentSectionStyle]}>
          {renderTabBody()}
        </View>
      </View>
    </ScrollView>
  );
});
UserScreen.displayName = 'UserScreen';

export default UserScreen;
