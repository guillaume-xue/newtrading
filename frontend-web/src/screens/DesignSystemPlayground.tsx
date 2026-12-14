// src/screens/DesignSystemPlayground.tsx
'use client';

import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { NumericInput } from '@/components/ui/NumericInput';
import { SelectTrigger } from '@/components/ui/SelectTrigger';
import { Switch } from '@/components/ui/Switch';
import { SearchBar } from '@/components/ui/SearchBar';
import { Checkbox } from '@/components/ui/Checkbox';
import { VDivider } from '@/components/ui/VDivider';
import { PortfolioPerformanceBadge } from '@/components/portfolio/components/PortfolioPerformanceBadge';
import { PercentageBadge } from '@/components/ui/PercentageBadge';
import { FinancialValue } from '@/components/ui/FinancialValue';
import { MarketTickerItem } from '@/components/market/components/MarketTickerItem';
import { HeatmapTile } from '@/components/market/components/HeatmapTile';
import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { MarketIndexCard } from '@/components/market/components/MarketIndexCard';
import { MarketCashInfo } from '@/components/market/components/MarketCashInfo';
import { AssetAllocationCard } from '@/components/portfolio/components/AssetAllocationCard';
import { AppHeader } from '@/components/layout/AppHeader';
import { TopMarketTickerBar } from '@/components/market/components/TopMarketTickerBar';
import { AppFooter } from '@/components/layout/AppFooter';
import { PortfolioTable } from '@/components/portfolio/components/tables/PortfolioTable';
import { PortfolioPositionRow } from '@/components/portfolio/components/tables/PortfolioPositionRow';
import { WatchlistCompactRow } from '@/components/watchlist/components/tables/WatchlistCompactRow';
import { MarketOverviewTable } from '@/components/market/components/tables/MarketOverviewTable';
import { MarketOverviewRow } from '@/components/market/components/tables/MarketOverviewRow';
import { WatchlistHeader } from '@/components/watchlist/components/tables/WatchlistHeader';
import {
  ChartToolbar,
  ChartTool,
} from '@/components/market/components/ChartToolbar';
import { TradingChart } from '@/components/market/components/TradingChart';
import { CreateAlertModal } from '@/components/market/components/CreateAlertModal';
import { OrderFormPanel } from '@/components/portfolio/components/OrderFormPanel';
import { LoginModal } from '@/components/auth/LoginModal';
import { SignUpModal } from '@/components/auth/SignUpModal';
import type { TransactionResponse } from '@/lib/api/tradeApi';
import { designSystemPlaygroundStyles as styles } from './design-system-playground.styles';

const DEMO_POSITIONS = [
  {
    id: 'demo-position',
    symbol: 'DAX40',
    direction: 'BUY' as const,
    entryPrice: 18280,
    takeProfit: 18500,
    stopLoss: 18100,
  },
];

const DEMO_TRANSACTIONS: TransactionResponse[] = [
  {
    id: 'demo-1',
    portfolioId: 'demo-portfolio',
    assetCode: 'DAX 40',
    orderDirection: 'BUY',
    quantity: 2,
    executionPrice: 18321.12,
    totalAmount: 36642.24,
    executedAt: '2026-10-12T09:30:00.000Z',
  },
  {
    id: 'demo-2',
    portfolioId: 'demo-portfolio',
    assetCode: 'S&P 500',
    orderDirection: 'SELL',
    quantity: 1,
    executionPrice: 5349.1,
    totalAmount: 5349.1,
    executedAt: '2026-10-12T11:45:00.000Z',
  },
];

const PRICE_OPTIONS = [
  { label: 'Dernier prix', value: 'last' },
  { label: 'Prix d’ouverture', value: 'open' },
  { label: 'Prix de clôture', value: 'close' },
];

/**
 * Bac à sable interne présentant les briques UI, tableaux, graphiques et
 * modales du design system NewTrading.
 */
export const DesignSystemPlayground: React.FC = React.memo(() => {
  const [appNotification, setAppNotification] = useState(true);
  const [numericValue, setNumericValue] = useState('1234.50');
  const [switchValue, setSwitchValue] = useState<'left' | 'right'>('left');
  const [selectedPrice, setSelectedPrice] = useState('last');
  const [activeChartTool, setActiveChartTool] =
    useState<ChartTool>('crosshair');
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);

  const handleDemoPress = useCallback(() => {
    console.log('Connexion Google');
  }, []);

  const openAlertModal = useCallback(() => {
    setIsAlertModalOpen(true);
  }, []);

  const closeAlertModal = useCallback(() => {
    setIsAlertModalOpen(false);
  }, []);

  const openLoginModal = useCallback(() => {
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  const openSignUpModal = useCallback(() => {
    setIsSignUpModalOpen(true);
  }, []);

  const closeSignUpModal = useCallback(() => {
    setIsSignUpModalOpen(false);
  }, []);

  const switchLoginToSignUp = useCallback(() => {
    setIsLoginModalOpen(false);
    setIsSignUpModalOpen(true);
  }, []);

  const switchSignUpToLogin = useCallback(() => {
    setIsSignUpModalOpen(false);
    setIsLoginModalOpen(true);
  }, []);

  const handleDemoOrderSuccess = useCallback(() => {
    console.log('Ordre de démonstration exécuté');
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>NEWTRADING · DESIGN SYSTEM</Text>
        <Text style={styles.heroTitle}>Bibliothèque de composants</Text>
        <Text style={styles.heroDescription}>
          Une vue d’ensemble des briques UI utilisées dans l’expérience de
          trading. Chaque carte présente les variantes et les états disponibles.
        </Text>
        <View style={styles.heroMeta}>
          <Text style={styles.heroMetaText}>Composants interactifs</Text>
          <View style={styles.metaDot} />
          <Text style={styles.heroMetaText}>États positifs et négatifs</Text>
          <View style={styles.metaDot} />
          <Text style={styles.heroMetaText}>Responsive</Text>
        </View>
      </View>

      <Text style={styles.title}>Actions & navigation</Text>
      <Text style={styles.sectionDescription}>
        Boutons, contrôles de saisie et composants de navigation.
      </Text>

      <View style={styles.row}>
        <Button
          bordered
          size="lg"
          label="Button"
          variant="outline"
          leftIcon="google"
          shape="pill"
          onPress={handleDemoPress}
        />
        <Button
          bordered
          size="lg"
          label="Button"
          variant="primary"
          leftIcon="email"
          shape="pill"
          onPress={handleDemoPress}
        />
        <Button
          bordered
          size="lg"
          label="Button"
          variant="secondary"
          shape="pill"
          onPress={handleDemoPress}
        />
      </View>

      <View style={styles.row}>
        <Button
          bordered
          size="lg"
          label="Button"
          variant="outline"
          leftIcon="apple"
          shape="rounded"
          onPress={handleDemoPress}
        />
        <Button
          bordered
          size="lg"
          label="Button"
          variant="secondary"
          leftIcon="apple"
          shape="rounded"
          onPress={handleDemoPress}
        />
      </View>

      <View style={styles.row}>
        <Button
          size="md"
          label="Button"
          variant="inverse"
          shape="rounded"
          onPress={handleDemoPress}
        />
        <Button
          size="md"
          label="Button"
          variant="primary"
          shape="rounded"
          onPress={handleDemoPress}
        />
        <Button
          size="md"
          label="Button"
          variant="secondary"
          shape="rounded"
          onPress={handleDemoPress}
        />
      </View>

      <View style={styles.row}>
        <Button
          size="lg"
          label="Acheter"
          subtitle="123,23"
          variant="buy"
          shape="rounded"
          roundedSide="left"
          style={styles.flexButton}
        />
        <Button
          size="lg"
          label="Vendre"
          subtitle="123,23"
          variant="sell"
          shape="rounded"
          roundedSide="right"
          style={styles.flexButton}
        />
      </View>

      <View style={styles.row}>
        <Button
          size="lg"
          label="Acheter"
          subtitle="123,23"
          disabled
          variant="buy"
          shape="rounded"
          roundedSide="left"
          style={styles.flexButton}
        />
        <Button
          size="lg"
          label="Vendre"
          subtitle="123,23"
          disabled
          variant="sell"
          shape="rounded"
          roundedSide="right"
          style={styles.flexButton}
        />
      </View>

      <View style={styles.row}>
        <Button
          label="Tout"
          variant="secondary"
          shape="rounded"
          size="sm"
          onPress={handleDemoPress}
        />
      </View>

      <Text style={styles.title}>Champs & contrôles</Text>
      <Text style={styles.sectionDescription}>
        Variantes par défaut, en erreur, compactes et orientées trading.
      </Text>
      <View style={styles.row}>
        <InputField placeholder="Text field" />
        <InputField placeholder="Text field" error />
        <InputField
          value="63,321.50"
          suffix="Limite"
          keyboardType="decimal-pad"
        />
        <NumericInput
          label="Montant"
          value={numericValue}
          onChangeText={setNumericValue}
          suffix="$"
          placeholder="0.00"
        />
      </View>

      <Text style={styles.title}>Sélection & recherche</Text>

      <View style={[styles.row, styles.selectRowTop]}>
        <SelectTrigger
          label="Prix"
          variant="boxed"
          direction="down"
          value={selectedPrice}
          options={PRICE_OPTIONS}
          onValueChange={setSelectedPrice}
        />
      </View>
      <View style={[styles.row, styles.selectRowMid]}>
        <SelectTrigger label="Prix" variant="ghost" direction="right" />
      </View>
      <View style={styles.row}>
        <Switch value={switchValue} onChange={setSwitchValue} />
      </View>

      <View style={styles.row}>
        <SearchBar placeholder="Rechercher" size="md" />
      </View>
      <View style={styles.row}>
        <SearchBar placeholder="Rechercher" size="sm" />
      </View>

      <View style={styles.row}>
        <Checkbox
          checked={appNotification}
          onChange={setAppNotification}
          label="Notification par l’application"
        />
      </View>

      <Text style={styles.title}>États & indicateurs</Text>
      <Text style={styles.sectionDescription}>
        Feedback visuel, performances et valeurs financières.
      </Text>

      <View style={styles.row}>
        <VDivider label="Ou" />
      </View>

      <View style={styles.row}>
        <PortfolioPerformanceBadge
          direction="up"
          label="+18 420,50 $ (+14,81% YTD)"
        />
        <PortfolioPerformanceBadge
          direction="down"
          label="-420,50 $ (-4,81% YTD)"
        />
      </View>

      <View style={styles.row}>
        <PercentageBadge value={0.43} />
        <PercentageBadge value={-0.43} />
      </View>

      <View style={styles.row}>
        <FinancialValue value={3123} type="amount" currency="$" />
        <FinancialValue value={-123} type="amount" currency="$" />
      </View>

      <View style={styles.row}>
        <FinancialValue value={0.43} type="percent" />
        <FinancialValue value={-0.43} type="percent" />
      </View>

      <Text style={styles.title}>Marchés & données</Text>
      <Text style={styles.sectionDescription}>
        Tickers, heatmaps et cartes de marché dans leurs principales variantes.
      </Text>

      <View style={styles.row}>
        <MarketTickerItem name="S&P 500" price={5349.1} changePercent={-0.43} />
      </View>

      <View style={styles.row}>
        <HeatmapTile
          symbol="NVDA"
          sector="Tech"
          changePercent={3.23}
          price="893,40$"
          bottomLayout="stacked"
        />
        <HeatmapTile
          symbol="NVDA"
          sector="Tech"
          changePercent={3.23}
          direction="down"
          price="893,40$"
          bottomLayout="stacked"
        />
      </View>

      <View style={styles.row}>
        <HeatmapTile
          symbol="NVDA"
          sector="Tech"
          changePercent={-3.23}
          direction="up"
          price="893,40$"
          bottomLayout="split"
        />
        <HeatmapTile
          symbol="NVDA"
          sector="Tech"
          changePercent={-3.23}
          price="893,40$"
          bottomLayout="split"
        />
      </View>

      <View style={styles.row}>
        <MarketTickerInfo
          title="ALLEMAGNE"
          subtitle="DAX 40"
          emphasis="subtitle"
        />
        <MarketTickerInfo
          title="ALLEMAGNE"
          subtitle="DAX 40"
          emphasis="title"
        />
        <MarketTickerInfo size="sm" title="SPX" />
      </View>

      <View style={styles.row}>
        <MarketIndexCard
          countryOrCategory="ALLEMAGNE"
          indexName="DAX 40"
          points={18321.12}
          equivalentAmount="2 283,10$"
          changePercent={0.43}
          cardType="index"
        />
        <MarketIndexCard
          countryOrCategory="ALLEMAGNE"
          indexName="DAX 40"
          points={18321.12}
          equivalentAmount="2 283,10$"
          changePercent={0.43}
          cardType="stock"
        />
        <MarketIndexCard
          countryOrCategory="ALLEMAGNE"
          indexName="DAX 40"
          points={18321.12}
          equivalentAmount="2 283,10$"
          changePercent={0.43}
          cardType="crypto"
        />
      </View>

      <View style={styles.row}>
        <MarketCashInfo label="LIQUIDITÉS" amount={100000} />
      </View>

      <Text style={styles.title}>Portfolio & structure</Text>
      <Text style={styles.sectionDescription}>
        Allocation, en-têtes et navigation de l’espace portefeuille.
      </Text>
      <View style={styles.row}>
        <AssetAllocationCard
          variant="crypto"
          label="Crypto"
          amount="85 710,00$"
          percentage={60.0}
        />
        <AssetAllocationCard
          variant="action"
          label="Action"
          amount="85 710,00$"
          percentage={60.0}
        />
        <AssetAllocationCard
          variant="etf"
          label="ETF"
          amount="85 710,00$"
          percentage={60.0}
        />
        <AppHeader
          variant="guest"
          activeNavId="markets"
          onLoginPress={handleDemoPress}
          onRegisterPress={handleDemoPress}
        />
        <AppHeader
          variant="authenticated"
          activeNavId="markets"
          cashAmount={100000}
        />
        <AppHeader
          variant="chart"
          cashAmount={100000}
          onAlertPress={handleDemoPress}
        />
      </View>

      <Text style={styles.title}>Trading & authentification</Text>
      <Text style={styles.sectionDescription}>
        Graphique, passage d’ordre, alertes et parcours de connexion.
      </Text>
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={styles.chartSymbol}>DAX 40</Text>
            <Text style={styles.chartSubLabel}>
              Graphique chandelier · démonstration
            </Text>
          </View>
          <Button
            label="Créer une alerte"
            variant="secondary"
            size="sm"
            onPress={openAlertModal}
          />
        </View>
        <View style={styles.chartViewport}>
          <TradingChart
            symbol="DAX40"
            chartType="candlestick"
            themeMode="light"
            activeTool={activeChartTool}
            positions={DEMO_POSITIONS}
          />
          <ChartToolbar
            activeTool={activeChartTool}
            onSelectTool={setActiveChartTool}
          />
        </View>
        <View style={styles.chartViewport}>
          <TradingChart
            symbol="DAX40"
            chartType="area"
            themeMode="light"
            activeTool={activeChartTool}
            positions={DEMO_POSITIONS}
          />
        </View>
      </View>

      <View style={styles.row}>
        <OrderFormPanel
          assetCode="DAX40"
          currentPrice={18321.12}
          availableBalance={100000}
          initialHistory={DEMO_TRANSACTIONS}
          onOrderSuccess={handleDemoOrderSuccess}
        />
      </View>

      <View style={styles.row}>
        <Button
          label="Ouvrir la connexion"
          variant="primary"
          size="md"
          onPress={openLoginModal}
        />
        <Button
          label="Créer un compte"
          variant="outline"
          size="md"
          onPress={openSignUpModal}
        />
      </View>

      <CreateAlertModal
        isOpen={isAlertModalOpen}
        onClose={closeAlertModal}
        assetCode="DAX40"
        currentPrice={18321.12}
      />
      <LoginModal
        visible={isLoginModalOpen}
        onClose={closeLoginModal}
        onSuccess={closeLoginModal}
        onNavigateToSignUp={switchLoginToSignUp}
      />
      <SignUpModal
        visible={isSignUpModalOpen}
        onClose={closeSignUpModal}
        onSuccess={closeSignUpModal}
        onNavigateToLogin={switchSignUpToLogin}
      />

      <Text style={styles.title}>Layout & tableaux</Text>
      <Text style={styles.sectionDescription}>
        Éléments structurants des écrans de marché et de portefeuille.
      </Text>
      <View style={styles.fullWidthCard}>
        <TopMarketTickerBar />
      </View>
      <View style={styles.fullWidthCard}>
        <AppFooter version="v1.0.0-beta" />
      </View>

      <View style={styles.fullWidthCard}>
        <PortfolioTable>
          <PortfolioPositionRow
            countryOrCategory="ALLEMAGNE"
            name="DAX 40"
            averagePrice={743.43}
            currentPrice={843.5}
            valuation={32980.0}
            quantity={40.0}
            unrealizedPnLAmount={3123.0}
            unrealizedPnLPercent={0.43}
            onManagePress={handleDemoPress}
          />
          <PortfolioPositionRow
            countryOrCategory="ALLEMAGNE"
            name="DAX 40"
            averagePrice={743.43}
            currentPrice={843.5}
            valuation={32980.0}
            quantity={40.0}
            unrealizedPnLAmount={-123.0}
            unrealizedPnLPercent={-0.43}
            onManagePress={handleDemoPress}
          />
        </PortfolioTable>
      </View>

      <View style={styles.fullWidthCard}>
        <WatchlistHeader />
        <WatchlistCompactRow
          symbol="SPX"
          lastPrice={7630.49}
          changeAmount={65.32}
          changePercent={0.4}
        />
        <WatchlistCompactRow
          symbol="SPX"
          lastPrice={7630.49}
          changeAmount={-65.32}
          changePercent={-0.4}
        />
      </View>

      <View style={styles.fullWidthCard}>
        <MarketOverviewTable>
          <MarketOverviewRow
            countryOrCategory="ALLEMAGNE"
            name="DAX 40"
            symbol="DAX40"
            price="63 343,50 $"
            changePercent={0.43}
            volume24h="28,4 Mds $"
          />
          <MarketOverviewRow
            countryOrCategory="ALLEMAGNE"
            name="DAX 40"
            symbol="DAX40"
            price="63 343,50 $"
            changePercent={-0.43}
            volume24h="28,4 Mds $"
          />
        </MarketOverviewTable>
      </View>
    </ScrollView>
  );
});
DesignSystemPlayground.displayName = 'DesignSystemPlayground';

export default DesignSystemPlayground;
