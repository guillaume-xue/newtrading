// src/screens/ScreenerScreen.tsx
'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text } from 'react-native';

import { AppHeader } from '@/components/layout/AppHeader';
import { AppFooter } from '@/components/layout/AppFooter';
import { TopMarketTickerBar } from '@/components/market/components/TopMarketTickerBar';
import {
  ScreenerTable,
  SortField,
  SortOrder,
} from '@/components/market/components/tables/ScreenerTable';
import { useAppTheme } from '@/theme/ThemeContext';
import { useScreenerData } from '@/hooks/useScreenerData';
import {
  AssetCategory,
  CATEGORY_LABELS,
  filterScreenerItems,
  sortScreenerItems,
} from '@/screens/screener/screenerHelpers';
import { ScreenerToolbar } from '@/screens/screener/ScreenerToolbar';
import {
  ResolvedScreenerScreenTheme,
  resolveScreenerScreenTheme,
  screenerScreenStyles as styles,
} from './screener-screen.styles';

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface ScreenerHeaderSectionProps {
  title: string;
  themed: ResolvedScreenerScreenTheme;
}

/** Bandeau supérieur affichant le libellé de la catégorie sélectionnée. */
const ScreenerHeaderSection: React.FC<ScreenerHeaderSectionProps> =
  React.memo(({ title, themed }) => (
    <View style={[styles.headerBlock, themed.headerBlockThemeStyle]}>
      <Text
        style={[styles.pageTitle, themed.pageTitleThemeStyle]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  ));
ScreenerHeaderSection.displayName = 'ScreenerHeaderSection';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Écran principal du Screener (Module 4 - NewTrading).
 * Orchestre la barre de marché, le header, les filtres/recherche et le tableau triable.
 */
export const ScreenerScreen: React.FC = React.memo(() => {
  const { theme } = useAppTheme();
  const { colors, primitives } = theme;

  const {
    items: screenerData,
    isInitialLoading,
    errorMessage,
    refresh,
  } = useScreenerData();

  const [selectedCategory, setSelectedCategory] =
    useState<AssetCategory>('TOUT');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('currentPrice');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortOrder('desc');
      }
    },
    [sortField]
  );

  const visibleItems = useMemo(() => {
    const filtered = filterScreenerItems(
      screenerData,
      selectedCategory,
      searchQuery
    );
    return sortScreenerItems(filtered, sortField, sortOrder);
  }, [screenerData, selectedCategory, searchQuery, sortField, sortOrder]);

  const themed = useMemo(
    () => resolveScreenerScreenTheme(colors, primitives),
    [colors, primitives]
  );

  return (
    <View style={[styles.screen, themed.screenThemeStyle]}>
      <TopMarketTickerBar />
      <AppHeader />

      <View style={styles.content}>
        <ScreenerHeaderSection
          title={CATEGORY_LABELS[selectedCategory]}
          themed={themed}
        />

        <View style={[styles.contentBlock, themed.contentBlockThemeStyle]}>
          <ScreenerToolbar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            resultCount={visibleItems.length}
          />

          <ScreenerTable
            items={visibleItems}
            isLoading={isInitialLoading && screenerData.length === 0}
            errorMessage={errorMessage}
            onRetry={refresh}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
          />
        </View>
      </View>

      <AppFooter />
    </View>
  );
});
ScreenerScreen.displayName = 'ScreenerScreen';

export default ScreenerScreen;
