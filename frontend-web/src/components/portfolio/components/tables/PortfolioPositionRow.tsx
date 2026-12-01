// src/components/portfolio/components/tables/PortfolioPositionRow.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { MarketTickerInfo } from '@/components/market/components/MarketTickerInfo';
import { FinancialValue } from '@/components/ui/FinancialValue';
import { PercentageBadge } from '@/components/ui/PercentageBadge';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ResolvedPortfolioPositionRowTheme,
  formatPositionDollarValue,
  formatPositionQuantity,
  portfolioPositionRowStyles as styles,
  resolvePortfolioPositionRowTheme,
} from './portfolio-position-row.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface PortfolioPositionRowProps {
  /** Catégorie, pays ou identifiant principal de l'actif. */
  countryOrCategory: string;
  /** Nom ou symbole de la position. */
  name: string;
  /** Icône optionnelle affichée dans `MarketTickerInfo`. */
  icon?: React.ReactNode;
  /** Prix moyen d'achat (PRU) sous forme numérique ou déjà formatée. */
  averagePrice: number | string;
  /** Cours actuel de l'actif sous forme numérique ou déjà formatée. */
  currentPrice: number | string;
  /** Valorisation totale de la position sous forme numérique ou formatée. */
  valuation: number | string;
  /** Quantité détenue sous forme numérique ou déjà formatée. */
  quantity: number | string;
  /** Unité associée à la quantité (par défaut `"Actions"`). */
  quantityUnit?: string;
  /** P&L latent absolu en dollars. */
  unrealizedPnLAmount: number;
  /** P&L latent relatif en pourcentage. */
  unrealizedPnLPercent: number;
  /** Callback déclenché au clic sur le bouton `"Gérer"`. */
  onManagePress?: () => void;
  /** Styles additionnels appliqués à la ligne. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composants de colonnes
 * ========================================================================== */

interface PositionAssetCellProps {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
}

/** Colonne 1 : identité de la position (`MarketTickerInfo`). */
const PositionAssetCell: React.FC<PositionAssetCellProps> = React.memo(
  ({ title, subtitle, icon }) => (
    <View style={styles.colAsset}>
      <MarketTickerInfo
        title={title}
        subtitle={subtitle}
        icon={icon}
        emphasis="title"
      />
    </View>
  )
);
PositionAssetCell.displayName = 'PositionAssetCell';

interface PositionPriceCellProps {
  formattedValue: string;
  themed: ResolvedPortfolioPositionRowTheme;
}

/** Colonne numérique unique (PRU ou Cours actuel). */
const PositionPriceCell: React.FC<PositionPriceCellProps> = React.memo(
  ({ formattedValue, themed }) => (
    <View style={styles.colNumber}>
      <Text
        style={[styles.mainValueText, themed.mainValueThemeStyle]}
        numberOfLines={1}
      >
        {formattedValue}
      </Text>
    </View>
  )
);
PositionPriceCell.displayName = 'PositionPriceCell';

interface PositionValuationCellProps {
  formattedValuation: string;
  formattedQuantity: string;
  themed: ResolvedPortfolioPositionRowTheme;
}

/** Colonne 4 : valorisation totale et quantité détenue. */
const PositionValuationCell: React.FC<PositionValuationCellProps> = React.memo(
  ({ formattedValuation, formattedQuantity, themed }) => (
    <View style={styles.colValuation}>
      <Text
        style={[styles.mainValueText, themed.mainValueThemeStyle]}
        numberOfLines={1}
      >
        {formattedValuation}
      </Text>
      <Text
        style={[styles.subValueText, themed.subValueThemeStyle]}
        numberOfLines={1}
      >
        {formattedQuantity}
      </Text>
    </View>
  )
);
PositionValuationCell.displayName = 'PositionValuationCell';

interface PositionActionCellProps {
  themed: ResolvedPortfolioPositionRowTheme;
  onManagePress?: () => void;
}

/** Colonne 7 : bouton d'action `"Gérer"`. */
const PositionActionCell: React.FC<PositionActionCellProps> = React.memo(
  ({ themed, onManagePress }) => (
    <View style={styles.colAction}>
      <Button
        label="Gérer"
        variant="outline"
        shape="rounded"
        size="sm"
        onPress={onManagePress}
        labelStyle={themed.actionButtonLabelStyle}
        style={[styles.actionBtn, themed.actionButtonThemeStyle]}
      />
    </View>
  )
);
PositionActionCell.displayName = 'PositionActionCell';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Ligne d'un tableau de positions du portefeuille affichant l'actif, le PRU,
 * le cours actuel, la valorisation/quantité, le P&L ($ et %) et l'action.
 */
export const PortfolioPositionRow: React.FC<PortfolioPositionRowProps> =
  React.memo(
    ({
      countryOrCategory,
      name,
      icon,
      averagePrice,
      currentPrice,
      valuation,
      quantity,
      quantityUnit = 'Actions',
      unrealizedPnLAmount,
      unrealizedPnLPercent,
      onManagePress,
      style,
    }) => {
      const { theme } = useAppTheme();
      const { colors, primitives } = theme;

      const themed = useMemo(
        () => resolvePortfolioPositionRowTheme(colors, primitives),
        [colors, primitives]
      );

      const formattedAveragePrice = useMemo(
        () => formatPositionDollarValue(averagePrice),
        [averagePrice]
      );

      const formattedCurrentPrice = useMemo(
        () => formatPositionDollarValue(currentPrice),
        [currentPrice]
      );

      const formattedValuation = useMemo(
        () => formatPositionDollarValue(valuation),
        [valuation]
      );

      const formattedQuantity = useMemo(
        () => formatPositionQuantity(quantity, quantityUnit),
        [quantity, quantityUnit]
      );

      return (
        <View style={[styles.row, themed.rowThemeStyle, style]}>
          <PositionAssetCell
            title={countryOrCategory}
            subtitle={name}
            icon={icon}
          />

          <PositionPriceCell
            formattedValue={formattedAveragePrice}
            themed={themed}
          />

          <PositionPriceCell
            formattedValue={formattedCurrentPrice}
            themed={themed}
          />

          <PositionValuationCell
            formattedValuation={formattedValuation}
            formattedQuantity={formattedQuantity}
            themed={themed}
          />

          <View style={styles.colPnL}>
            <FinancialValue
              value={unrealizedPnLAmount}
              type="amount"
              currency="$"
              size="md"
            />
          </View>

          <View style={styles.colBadge}>
            <PercentageBadge value={unrealizedPnLPercent} />
          </View>

          <PositionActionCell
            themed={themed}
            onManagePress={onManagePress}
          />
        </View>
      );
    }
  );
PortfolioPositionRow.displayName = 'PortfolioPositionRow';

export default PortfolioPositionRow;
