// src/components/layout/useHeaderSessionData.ts
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { alertApi, AlertResponse } from '@/lib/api/alertApi';
import { tradeApi } from '@/lib/api/tradeApi';

const ALERTS_POLL_INTERVAL_MS = 30000;
const PORTFOLIO_UPDATED_EVENT = 'portfolio:updated';

export interface UseHeaderSessionDataParams {
  /** Indique si l'utilisateur est authentifié. */
  isAuthenticated: boolean;
  /** Montant de liquidités de repli lorsque le solde réel n'est pas encore chargé. */
  fallbackCashAmount?: number | string;
}

/**
 * Gère les données dynamiques de session du header : solde de liquidités
 * synchronisé avec les mises à jour de portefeuille et alertes déclenchées.
 */
export function useHeaderSessionData({
  isAuthenticated,
  fallbackCashAmount,
}: UseHeaderSessionDataParams) {
  const [realCashBalance, setRealCashBalance] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<AlertResponse[]>([]);
  const [notifLoading, setNotifLoading] = useState<boolean>(false);

  const fetchLiveBalance = useCallback(async () => {
    if (!isAuthenticated) {
      setRealCashBalance(null);
      return;
    }

    try {
      const pnl = await tradeApi.getPnL();
      if (pnl && typeof pnl.currentBalance === 'number') {
        setRealCashBalance(pnl.currentBalance);
      }
    } catch {
      // Ignoré si l'endpoint est indisponible
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Diffère le premier appel pour éviter un déclenchement synchrone dans l'effet
    const initialTimer = setTimeout(() => {
      void fetchLiveBalance();
    }, 0);

    const handlePortfolioUpdate = () => {
      void fetchLiveBalance();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(PORTFOLIO_UPDATED_EVENT, handlePortfolioUpdate);
    }

    return () => {
      clearTimeout(initialTimer);
      if (typeof window !== 'undefined') {
        window.removeEventListener(
          PORTFOLIO_UPDATED_EVENT,
          handlePortfolioUpdate
        );
      }
    };
  }, [fetchLiveBalance]);

  const fetchTriggeredAlerts = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    try {
      setNotifLoading(true);
      const alerts = await alertApi.getAlerts();
      setNotifications(alerts.filter((a) => a.isTriggered));
    } catch {
      // Ignoré si l'endpoint est indisponible
    } finally {
      setNotifLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const initialTimer = setTimeout(() => {
      void fetchTriggeredAlerts();
    }, 0);

    const interval = setInterval(() => {
      void fetchTriggeredAlerts();
    }, ALERTS_POLL_INTERVAL_MS);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isAuthenticated, fetchTriggeredAlerts]);

  const resetSessionData = useCallback(() => {
    setRealCashBalance(null);
    setNotifications([]);
  }, []);

  const displayedCashAmount = useMemo(() => {
    if (realCashBalance !== null) return realCashBalance;
    if (fallbackCashAmount !== undefined && fallbackCashAmount !== null) {
      return fallbackCashAmount;
    }
    return 0;
  }, [realCashBalance, fallbackCashAmount]);

  const activeNotifications = useMemo(
    () => (isAuthenticated ? notifications : []),
    [isAuthenticated, notifications]
  );

  return {
    displayedCashAmount,
    notifications: activeNotifications,
    notifLoading,
    fetchLiveBalance,
    fetchTriggeredAlerts,
    resetSessionData,
  };
}

export default useHeaderSessionData;
