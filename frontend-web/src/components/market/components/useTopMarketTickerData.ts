// src/components/market/components/useTopMarketTickerData.ts
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchScreenerData } from '@/lib/api/marketApi';
import {
  TickerData,
  createInitialCanonicalTickers,
  isIndexOpenInFrance,
  mapScreenerToCanonicalTickers,
  resolveTimezoneDisplay,
} from './top-market-ticker-bar.styles';

const CLOCK_REFRESH_MS = 30000;
const SCREENER_REFRESH_MS = 15000;

export interface UseTopMarketTickerDataParams {
  /** Force l'état d'ouverture du marché lorsqu'il est fourni. */
  isMarketOpen?: boolean;
  /** Libellé personnalisé remplaçant l'état par défaut (`Indices ouverts` / `Indices fermés`). */
  statusLabel?: string;
  /** Fuseau horaire IANA utilisé pour l'affichage de l'horloge (par défaut `'Europe/Paris'`). */
  timezone?: string;
}

/**
 * Charge périodiquement les 10 indices canoniques depuis le screener et calcule
 * l'état d'ouverture des marchés ainsi que l'étiquette de fuseau horaire.
 */
export function useTopMarketTickerData({
  isMarketOpen,
  statusLabel,
  timezone = 'Europe/Paris',
}: UseTopMarketTickerDataParams) {
  const [tickers, setTickers] = useState<TickerData[]>(
    createInitialCanonicalTickers
  );
  const [nowTick, setNowTick] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowTick(new Date());
    }, CLOCK_REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  const loadCanonicalIndices = useCallback(async (isMounted: () => boolean) => {
    try {
      const data = await fetchScreenerData();
      if (!isMounted() || !Array.isArray(data)) return;
      setTickers(mapScreenerToCanonicalTickers(data));
    } catch (err) {
      console.warn(
        'Erreur chargement des 10 indices (TopMarketTickerBar) :',
        err
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    const checkMounted = () => active;

    // Diffère le premier chargement pour éviter un setState synchrone dans l'effet
    const initialTimer = setTimeout(() => {
      void loadCanonicalIndices(checkMounted);
    }, 0);

    const refreshInterval = setInterval(() => {
      void loadCanonicalIndices(checkMounted);
    }, SCREENER_REFRESH_MS);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(refreshInterval);
    };
  }, [loadCanonicalIndices]);

  const marketState = useMemo(() => {
    if (typeof isMarketOpen === 'boolean') {
      return {
        isOpen: isMarketOpen,
        label:
          statusLabel ?? (isMarketOpen ? 'Indices ouverts' : 'Indices fermés'),
      };
    }

    const isOpen = tickers.some((t) =>
      isIndexOpenInFrance(t.sessionZone, nowTick)
    );

    if (statusLabel) {
      return { isOpen, label: statusLabel };
    }

    return {
      isOpen,
      label: isOpen ? 'Indices ouverts' : 'Indices fermés',
    };
  }, [isMarketOpen, statusLabel, tickers, nowTick]);

  const timezoneDisplay = useMemo(
    () => resolveTimezoneDisplay(timezone, nowTick),
    [timezone, nowTick]
  );

  return {
    tickers,
    marketState,
    timezoneDisplay,
  };
}

export default useTopMarketTickerData;
