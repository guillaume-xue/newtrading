'use client';

import React from 'react';
import { View, Text, Pressable, StyleSheet, ViewStyle } from 'react-native';

import { SearchBar } from '@/components/ui/SearchBar';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  AssetCategory,
  SCREENER_CATEGORIES,
  CATEGORY_LABELS,
} from '@/screens/screener/screenerHelpers';

export interface ScreenerToolbarProps {
  selectedCategory: AssetCategory;
  onSelectCategory: (category: AssetCategory) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  resultCount: number;
  style?: ViewStyle;
}

/**
 * Barre de contrôle du Screener :
 * - Onglets de filtrage par classe d'actifs (TOUT, ACTIONS, CRYPTO, INDICES)
 * - Recherche instantanée par ticker ou nom
 * - Compteur de résultats en chiffres tabulaires
 */
export const ScreenerToolbar: React.FC<ScreenerToolbarProps> = React.memo(
  ({
    selectedCategory,
    onSelectCategory,
    searchQuery,
    onChangeSearchQuery,
    resultCount,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const textPrimary = colors['colors_text_primary'];
    const textSecondary = colors['colors_text_secondary'];
    const bgPrimary = colors['colors_bg_primary'];
    const outlineBorder = colors['colors_button_outline-border'];
    const radiusMd = primitives['spacing & layout_border radius_radius-md'] ?? 8;

    return (
      <View style={[styles.container, style]}>
        <View style={styles.topRow}>
          {/* Onglets de catégories */}
          <View
            accessibilityRole="tablist"
            style={styles.categoryTabs}
          >
            {SCREENER_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => onSelectCategory(category)}
                  style={({ pressed }) => [
                    styles.categoryTab,
                    { borderRadius: radiusMd },
                    isActive && {
                      backgroundColor: bgPrimary,
                      borderColor: outlineBorder,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryTabText,
                      {
                        color: isActive ? textPrimary : textSecondary,
                        fontWeight: isActive ? '700' : '500',
                      },
                    ]}
                  >
                    {CATEGORY_LABELS[category]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Recherche rapide + compteur */}
          <View style={styles.controlsRight}>
            <View style={styles.searchWrapper}>
              <SearchBar
                size="md"
                value={searchQuery}
                onChangeText={onChangeSearchQuery}
                placeholder="Rechercher un ticker (ex. AAPL, BTC)..."
                accessibilityLabel="Rechercher un actif"
              />
            </View>

            <Text
              style={[styles.countText, { color: textSecondary }]}
              numberOfLines={1}
            >
              {resultCount} {resultCount > 1 ? 'actifs' : 'actif'}
            </Text>
          </View>
        </View>
      </View>
    );
  }
);

ScreenerToolbar.displayName = 'ScreenerToolbar';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  categoryTab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryTabText: {
    fontSize: 13,
    lineHeight: 18,
  },
  controlsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexGrow: 1,
    justifyContent: 'flex-end',
    maxWidth: 460,
  },
  searchWrapper: {
    flex: 1,
    minWidth: 200,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.82,
  },
});

export default ScreenerToolbar;
