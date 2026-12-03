// src/components/features/market/components/useMarketHeatmapData.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchScreenerData, ScreenerModel } from '@/lib/api/marketApi';
import {
  HEATMAP_REFRESH_INTERVAL_MS,
  selectHeatmapHoldings,
} from './market-heatmap-widget.styles';

/**
 * Charge et rafraîchit périodiquement les principaux actifs affichés dans la
 * carte de chaleur (`MarketHeatmapWidget`).
 */
export function useMarketHeatmapData() {
  const [holdings, setHoldings] = useState<ScreenerModel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadMarketHoldings = useCallback(async (isMounted: () => boolean) => {
    try {
      const data = await fetchScreenerData();
      if (!isMounted() || !Array.isArray(data) || data.length === 0) {
        return;
      }
      setHoldings(selectHeatmapHoldings(data));
    } catch (err) {
      console.warn('Erreur chargement Heatmap :', err);
    } finally {
      if (isMounted()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    const checkMounted = () => active;

    // Diffère le premier appel pour éviter les rendus en cascade synchrones
    const initialTimer = setTimeout(() => {
      void loadMarketHoldings(checkMounted);
    }, 0);

    const interval = setInterval(() => {
      void loadMarketHoldings(checkMounted);
    }, HEATMAP_REFRESH_INTERVAL_MS);

    return () => {
      active = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [loadMarketHoldings]);

  return { holdings, loading };
}

export default useMarketHeatmapData;
