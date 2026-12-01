'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { AppHeader } from '@/components/layout/AppHeader';
import { AppFooter } from '@/components/layout/AppFooter';
import { TopMarketTickerBar } from '@/components/layout/TopMarketTickerBar';
import {
  ScreenerTable,
  SortField,
  SortOrder,
} from '@/components/features/market/components/tables/ScreenerTable';
import { useAppTheme } from '@/theme/ThemeContext';
import { useScreenerData } from '@/hooks/useScreenerData';
import {
  AssetCategory,
  CATEGORY_LABELS,
  filterScreenerItems,
  sortScreenerItems,
} from '@/screens/screener/screenerHelpers';
import { ScreenerToolbar } from '@/screens/screener/ScreenerToolbar';

/**
 * Écran principal du Screener (Module 4 - NewTrading).
 * Orchestre la barre de marché, le header, les filtres/recherche et le tableau triable.
 */
export const ScreenerScreen: React.FC = () => {
  const { theme } = useAppTheme();
  const { colors, primitives } = theme;

  const {
    items: screenerData,
    isInitialLoading,
    errorMessage,
    refresh,
  } = useScreenerData();

  const [selectedCategory, setSelectedCategory] = useState<AssetCategory>('TOUT');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('currentPrice');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const textPrimary = colors['colors_text_primary'];
  const bgPrimary = colors['colors_bg_primary'];
  const bgCard = colors['colors_bg_secondary'];
  const borderCard = colors['colors_divider_text'];

  const cardPadding = primitives['spacing & layout_padding & margin_space-16'] ?? 64;
  const cardRadius = primitives['spacing & layout_border radius_radius-md'] ?? 8;
  const titleFontSize = primitives['typography_font size_font-size-64'] ?? 64;
  const titleLineHeight = primitives['typography_line height_line-height-64'] ?? 64;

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
    const filtered = filterScreenerItems(screenerData, selectedCategory, searchQuery);
    return sortScreenerItems(filtered, sortField, sortOrder);
  }, [screenerData, selectedCategory, searchQuery, sortField, sortOrder]);

  return (
    <View style={[styles.screen, { backgroundColor: bgPrimary }]}>
      <TopMarketTickerBar />
      <AppHeader />

      <View style={styles.content}>
        {/* En-tête de section */}
        <View
          style={[
            styles.headerBlock,
            {
              backgroundColor: bgCard,
              borderColor: borderCard,
              padding: cardPadding,
              borderRadius: cardRadius,
            },
          ]}
        >
          <Text
            style={[
              styles.pageTitle,
              {
                color: textPrimary,
                fontSize: titleFontSize,
                lineHeight: titleLineHeight,
              },
            ]}
          >
            {CATEGORY_LABELS[selectedCategory]}
          </Text>
        </View>

        {/* Conteneur filtres + tableau */}
        <View
          style={[
            styles.contentBlock,
            {
              backgroundColor: bgCard,
              borderColor: borderCard,
              padding: cardPadding,
              borderRadius: cardRadius,
            },
          ]}
        >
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
};

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    minHeight: '100vh' as any,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  content: {
    width: '100%',
    paddingVertical: 4,
    flex: 1,
    gap: 4,
  },
  headerBlock: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageTitle: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  contentBlock: {
    flexDirection: 'column',
    flex: 1,
    gap: 32,
  },
});

export default ScreenerScreen;
