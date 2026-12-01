// components/portfolio/components/OrderFormPanel.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { WidgetHeader } from '@/components/ui/WidgetHeader';
import { LoginModal } from '@/components/auth/LoginModal';
import { useAppTheme } from '@/theme/ThemeContext';
import { TransactionResponse } from '@/lib/api/tradeApi';
import {
  ResolvedOrderFormPanelTheme,
  formatOrderAvailableBalance,
  formatOrderLivePrice,
  formatTransactionDate,
  formatTransactionPrice,
  formatTransactionQuantity,
  orderFormPanelStyles as styles,
  resolveOrderFormPanelTheme,
  resolveTransactionDirectionStyle,
} from './order-form-panel.styles';
import { useOrderFormPanel } from './useOrderFormPanel';

export type { OrderDirection } from './order-form-panel.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface OrderFormPanelProps {
  /** Symbole de l'actif négocié (ex. `"AAPL"`, `"BTC"`). */
  assetCode: string;
  /** Prix courant du marché en USD. */
  currentPrice: number;
  /** Solde de liquidités disponible pour l'utilisateur. */
  availableBalance: number;
  /** Callback déclenché après l'exécution réussie d'un ordre. */
  onOrderSuccess: () => void;
  /** Historique initial optionnel évitant un appel réseau au montage. */
  initialHistory?: TransactionResponse[];
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface TransactionHistoryRowProps {
  transaction: TransactionResponse;
  themed: ResolvedOrderFormPanelTheme;
}

/** Ligne unique de l'historique des ordres exécutés. */
const TransactionHistoryRow: React.FC<TransactionHistoryRowProps> = React.memo(
  ({ transaction, themed }) => {
    const directionStyle = resolveTransactionDirectionStyle(
      transaction.orderDirection,
      themed
    );
    const formattedDate = useMemo(
      () => formatTransactionDate(transaction.executedAt),
      [transaction.executedAt]
    );
    const formattedQuantity = useMemo(
      () => formatTransactionQuantity(transaction.quantity),
      [transaction.quantity]
    );
    const formattedPrice = useMemo(
      () => formatTransactionPrice(transaction.executionPrice),
      [transaction.executionPrice]
    );

    return (
      <View style={[styles.historyRow, themed.historyRowThemeStyle]}>
        <View style={styles.historyMain}>
          <View style={styles.historyTitleRow}>
            <Text style={[styles.historyAsset, themed.primaryTextThemeStyle]}>
              {transaction.assetCode}
            </Text>
            <Text style={[styles.historyDirection, directionStyle]}>
              {transaction.orderDirection}
            </Text>
          </View>
          <Text style={[styles.historyDate, themed.mutedTextThemeStyle]}>
            {formattedDate}
          </Text>
        </View>
        <View style={styles.historyValues}>
          <Text style={[styles.historyValue, themed.primaryTextThemeStyle]}>
            {formattedQuantity}
          </Text>
          <Text style={[styles.historyPrice, themed.mutedTextThemeStyle]}>
            {formattedPrice}
          </Text>
        </View>
      </View>
    );
  }
);
TransactionHistoryRow.displayName = 'TransactionHistoryRow';

interface OrderHistorySectionProps {
  isAuthenticated: boolean;
  history: TransactionResponse[];
  historyLoading: boolean;
  historyError: string | null;
  themed: ResolvedOrderFormPanelTheme;
}

/** Section défilante affichant l'état ou la liste des transactions récentes. */
const OrderHistorySection: React.FC<OrderHistorySectionProps> = React.memo(
  ({
    isAuthenticated,
    history,
    historyLoading,
    historyError,
    themed,
  }) => {
    const renderContent = () => {
      if (historyLoading) {
        return (
          <View style={styles.historyFeedback}>
            <ActivityIndicator
              size="small"
              color={themed.mutedTextThemeStyle.color}
            />
            <Text
              style={[styles.historyFeedbackText, themed.mutedTextThemeStyle]}
            >
              Chargement…
            </Text>
          </View>
        );
      }

      if (historyError) {
        return (
          <Text style={[styles.historyErrorText, themed.errorTextThemeStyle]}>
            {historyError}
          </Text>
        );
      }

      if (!isAuthenticated) {
        return (
          <Text style={[styles.emptyHistoryText, themed.mutedTextThemeStyle]}>
            Connectez-vous pour voir votre historique
          </Text>
        );
      }

      if (history.length === 0) {
        return (
          <Text style={[styles.emptyHistoryText, themed.mutedTextThemeStyle]}>
            Aucune transaction
          </Text>
        );
      }

      return history.map((transaction) => (
        <TransactionHistoryRow
          key={transaction.id}
          transaction={transaction}
          themed={themed}
        />
      ));
    };

    return (
      <>
        <WidgetHeader title="HISTORIQUE" />
        <ScrollView
          style={styles.historyList}
          contentContainerStyle={[
            styles.historyContent,
            themed.historyContentThemeStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {renderContent()}
        </ScrollView>
      </>
    );
  }
);
OrderHistorySection.displayName = 'OrderHistorySection';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Panneau de passage d'ordres simulés (`Buy` / `Sell`) au prix du marché
 * accompagné de l'historique récent des transactions de l'utilisateur.
 */
export const OrderFormPanel: React.FC<OrderFormPanelProps> = React.memo(
  ({
    assetCode,
    currentPrice,
    availableBalance,
    onOrderSuccess,
    initialHistory,
  }) => {
    const { theme } = useAppTheme();
    const { colors } = theme;

    const themed = useMemo(
      () => resolveOrderFormPanelTheme(colors),
      [colors]
    );

    const {
      isAuthenticated,
      direction,
      size,
      loading,
      errorMessage,
      history,
      historyLoading,
      historyError,
      isAuthModalVisible,
      handleSizeChange,
      handleBuyPress,
      handleSellPress,
      handleCloseAuthModal,
      handleAuthSuccess,
    } = useOrderFormPanel({
      assetCode,
      onOrderSuccess,
      initialHistory,
    });

    const formattedLivePrice = useMemo(
      () => formatOrderLivePrice(currentPrice),
      [currentPrice]
    );

    const formattedAvailableBalance = useMemo(
      () => formatOrderAvailableBalance(availableBalance),
      [availableBalance]
    );

    const marketSuffixNode = useMemo(
      () => (
        <Text style={[styles.suffixText, themed.suffixTextThemeStyle]}>
          Marché
        </Text>
      ),
      [themed.suffixTextThemeStyle]
    );

    const availableBalanceSuffixNode = useMemo(
      () => (
        <Text style={[styles.suffixText, themed.suffixTextThemeStyle]}>
          Dispo: {formattedAvailableBalance}
        </Text>
      ),
      [themed.suffixTextThemeStyle, formattedAvailableBalance]
    );

    return (
      <>
        <View style={[styles.container, themed.containerThemeStyle]}>
          <WidgetHeader title="ORDRE" />

          <View style={styles.buttonSegment}>
            <Button
              label="Buy"
              subtitle={formattedLivePrice}
              variant={direction === 'BUY' ? 'buy' : 'secondary'}
              shape="rounded"
              size="md"
              roundedSide="left"
              onPress={handleBuyPress}
              style={styles.segmentButton}
            />
            <Button
              label="Sell"
              subtitle={formattedLivePrice}
              variant={direction === 'SELL' ? 'sell' : 'secondary'}
              shape="rounded"
              size="md"
              roundedSide="right"
              onPress={handleSellPress}
              style={styles.segmentButton}
            />
          </View>

          <View style={styles.fieldWrapper}>
            <InputField
              label="Price (USD)"
              value={formattedLivePrice}
              editable={false}
              suffix={marketSuffixNode}
              style={[styles.fieldInput, themed.fieldInputThemeStyle]}
            />
          </View>

          <View style={styles.fieldWrapper}>
            <InputField
              label={`Size (${assetCode})`}
              value={size}
              onChangeText={handleSizeChange}
              keyboardType="decimal-pad"
              suffix={availableBalanceSuffixNode}
              style={[styles.fieldInput, themed.fieldInputThemeStyle]}
            />
          </View>

          {loading ? (
            <View style={styles.feedbackRow}>
              <ActivityIndicator
                size="small"
                color={themed.loadingIndicatorColor}
              />
              <Text style={[styles.feedbackText, themed.mutedTextThemeStyle]}>
                Exécution au cours du marché en cours…
              </Text>
            </View>
          ) : null}

          {errorMessage ? (
            <Text style={[styles.errorText, themed.errorTextThemeStyle]}>
              {errorMessage}
            </Text>
          ) : null}

          <OrderHistorySection
            isAuthenticated={isAuthenticated}
            history={history}
            historyLoading={historyLoading}
            historyError={historyError}
            themed={themed}
          />
        </View>

        <LoginModal
          visible={isAuthModalVisible}
          onClose={handleCloseAuthModal}
          onSuccess={handleAuthSuccess}
        />
      </>
    );
  }
);
OrderFormPanel.displayName = 'OrderFormPanel';

export default OrderFormPanel;
