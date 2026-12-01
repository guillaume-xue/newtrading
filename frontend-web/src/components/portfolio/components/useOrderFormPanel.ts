// components/portfolio/components/useOrderFormPanel.ts
'use client';

import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/useAuthStore';
import { TransactionResponse, tradeApi } from '@/lib/api/tradeApi';
import {
  DEFAULT_ORDER_SIZE,
  ORDER_HISTORY_PAGE_SIZE,
  OrderDirection,
  PORTFOLIO_UPDATED_EVENT,
  parseOrderQuantity,
  resolveHistoryLoadErrorMessage,
  resolveOrderExecutionErrorMessage,
} from './order-form-panel.styles';

export interface UseOrderFormPanelParams {
  assetCode: string;
  onOrderSuccess: () => void;
  initialHistory?: TransactionResponse[];
}

/**
 * Encapsule l'état du formulaire d'ordre (`BUY` / `SELL`), le chargement de
 * l'historique des transactions et la modale d'authentification requise.
 */
export function useOrderFormPanel({
  assetCode,
  onOrderSuccess,
  initialHistory,
}: UseOrderFormPanelParams) {
  const { isAuthenticated } = useAuthStore();

  const [direction, setDirection] = useState<OrderDirection>('BUY');
  const [size, setSize] = useState<string>(DEFAULT_ORDER_SIZE);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<TransactionResponse[]>(
    initialHistory ?? []
  );
  const [historyLoading, setHistoryLoading] = useState<boolean>(!initialHistory);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [isAuthModalVisible, setIsAuthModalVisible] = useState<boolean>(false);

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) {
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const response = await tradeApi.getOrderHistory(
        0,
        ORDER_HISTORY_PAGE_SIZE
      );
      setHistory(response.content);
    } catch (error: unknown) {
      setHistoryError(resolveHistoryLoadErrorMessage(error));
    } finally {
      setHistoryLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (initialHistory) return;

    const timeoutId = setTimeout(() => {
      void loadHistory();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadHistory, assetCode, initialHistory]);

  const handleSizeChange = useCallback((nextSize: string) => {
    setSize(nextSize);
    setErrorMessage(null);
  }, []);

  const handleExecuteOrder = useCallback(
    async (targetDirection: OrderDirection) => {
      setDirection(targetDirection);

      if (!isAuthenticated) {
        setErrorMessage(
          'Veuillez vous connecter pour exécuter un ordre simulé.'
        );
        setIsAuthModalVisible(true);
        return;
      }

      const parsedQuantity = parseOrderQuantity(size);
      if (parsedQuantity <= 0) {
        setErrorMessage('La quantité doit être strictement positive');
        return;
      }

      setLoading(true);
      setErrorMessage(null);

      try {
        await tradeApi.placeOrder({
          assetCode,
          orderDirection: targetDirection,
          quantity: parsedQuantity,
        });

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(PORTFOLIO_UPDATED_EVENT));
        }

        onOrderSuccess();
        setSize(DEFAULT_ORDER_SIZE);

        if (!initialHistory) {
          await loadHistory();
        }
      } catch (error: unknown) {
        setErrorMessage(resolveOrderExecutionErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, size, assetCode, onOrderSuccess, initialHistory, loadHistory]
  );

  const handleBuyPress = useCallback(() => {
    void handleExecuteOrder('BUY');
  }, [handleExecuteOrder]);

  const handleSellPress = useCallback(() => {
    void handleExecuteOrder('SELL');
  }, [handleExecuteOrder]);

  const handleCloseAuthModal = useCallback(() => {
    setIsAuthModalVisible(false);
  }, []);

  const handleAuthSuccess = useCallback(() => {
    setIsAuthModalVisible(false);
    setErrorMessage(null);
    void loadHistory();
  }, [loadHistory]);

  return {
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
  };
}
