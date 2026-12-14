// src/components/features/market/components/CommoditiesAndCurrenciesWidget.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';

import { MarketIndexCard } from './MarketIndexCard';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  CommodityCurrencyItem,
  DEFAULT_COMMODITY_CURRENCY_ITEMS,
  commoditiesAndCurrenciesWidgetStyles as styles,
  resolveCommoditiesWidgetThemeStyle,
} from './commodities-and-currencies-widget.styles';

export type { CommodityCurrencyItem } from './commodities-and-currencies-widget.styles';
export { DEFAULT_COMMODITY_CURRENCY_ITEMS } from './commodities-and-currencies-widget.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface CommoditiesAndCurrenciesWidgetProps {
  /** Titre affiché en haut du widget. */
  title?: string;
  /** Callback déclenché au clic sur le lien `"Consulter d'autres actifs >"`. */
  onViewAllPress?: () => void;
  /** Callback déclenché au clic sur la carte d'un actif avec son symbole. */
  onAssetPress?: (symbol: string) => void;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface CommodityCurrencyRowProps {
  item: CommodityCurrencyItem;
  onAssetPress?: (symbol: string) => void;
}

/** Carte interactive d'un actif matières premières / devises. */
const CommodityCurrencyRow: React.FC<CommodityCurrencyRowProps> = React.memo(
  ({ item, onAssetPress }) => {
    const handlePress = useCallback(() => {
      onAssetPress?.(item.symbol);
    }, [onAssetPress, item.symbol]);

    return (
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${item.indexName} (${item.symbol})`}
      >
        <MarketIndexCard
          countryOrCategory={item.countryOrCategory}
          indexName={item.indexName}
          symbol={item.symbol}
          points={0}
          equivalentAmount={item.equivalentAmount}
          changePercent={item.changePercent}
          cardType="crypto"
          style={styles.card}
        />
      </Pressable>
    );
  }
);
CommodityCurrencyRow.displayName = 'CommodityCurrencyRow';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Widget latéral présentant un aperçu compact des matières premières et
 * devises avec accès rapide à la vue détaillée ou au screener complet.
 */
export const CommoditiesAndCurrenciesWidget: React.FC<CommoditiesAndCurrenciesWidgetProps> =
  React.memo(
    ({
      title = 'Matières & Devises',
      onViewAllPress,
      onAssetPress,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const themed = useMemo(
        () => resolveCommoditiesWidgetThemeStyle(colors, primitives),
        [colors, primitives]
      );

      const getViewAllStyle = useCallback(
        ({ pressed }: { pressed: boolean }) => [
          styles.viewAllBtn,
          pressed && styles.pressed,
        ],
        []
      );

      return (
        <View style={[styles.container, themed.containerThemeStyle]}>
          {/* 1. Titre */}
          <Text style={[styles.title, themed.titleThemeStyle]}>
            {title}
          </Text>

          {/* 2. Liste de cartes compactes (`cardType="crypto"`) */}
          <View style={styles.list}>
            {DEFAULT_COMMODITY_CURRENCY_ITEMS.map((item) => (
              <CommodityCurrencyRow
                key={item.id}
                item={item}
                onAssetPress={onAssetPress}
              />
            ))}
          </View>

          {/* 3. Lien d'action inférieur */}
          <Pressable
            onPress={onViewAllPress}
            hitSlop={8}
            accessibilityRole="button"
            style={getViewAllStyle}
          >
            <Text style={[styles.viewAllText, themed.viewAllTextThemeStyle]}>
              Consulter d&apos;autres actifs &gt;
            </Text>
          </Pressable>
        </View>
      );
    }
  );
CommoditiesAndCurrenciesWidget.displayName = 'CommoditiesAndCurrenciesWidget';

export default CommoditiesAndCurrenciesWidget;
