// src/hooks/useScreenerData.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

import { fetchScreenerData } from '@/lib/api/marketApi';
import { ScreenerItem } from '@/components/market/components/tables/ScreenerTable';
import { mapScreenerModelToItem } from '@/screens/screener/screenerHelpers';

const POLLING_INTERVAL_MS = 15_000;

export interface UseScreenerDataResult {
  items: ScreenerItem[];
  isInitialLoading: boolean;
  isRefreshing: boolean;
  errorMessage: string | null;
  refresh: () => Promise<void>;
}

/**
 * Gère le chargement des données du Screener, le polling périodique (15s)
 * et l'ignorance des réponses obsolètes en cas de chevauchement de requêtes.
 */
export function useScreenerData(
  pollingIntervalMs: number = POLLING_INTERVAL_MS
): UseScreenerDataResult {
  const [items, setItems] = useState<ScreenerItem[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requestIdRef = useRef<number>(0);
  const hasLoadedOnceRef = useRef<boolean>(false);

  const loadScreener = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;

    if (hasLoadedOnceRef.current) {
      setIsRefreshing(true);
    } else {
      setIsInitialLoading(true);
    }

    try {
      const rawData = await fetchScreenerData();
      // Ignore la réponse si une requête plus récente a été déclenchée
      if (currentRequestId !== requestIdRef.current) return;

      const mapped = Array.isArray(rawData)
        ? rawData.map(mapScreenerModelToItem)
        : [];

      setItems(mapped);
      setErrorMessage(null);
      hasLoadedOnceRef.current = true;
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) return;

      console.error('[Screener] Échec du chargement des données :', error);
      // Conserve les dernières données affichées si un rafraîchissement échoue
      if (!hasLoadedOnceRef.current) {
        setErrorMessage('Impossible de charger les actifs pour le moment.');
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    // Diffère l'exécution initiale pour éviter les rendus en cascade synchrones
    const initialTimer = setTimeout(() => {
      void loadScreener();
    }, 0);

    const pollTimer = setInterval(() => {
      void loadScreener();
    }, pollingIntervalMs);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(pollTimer);
    };
  }, [loadScreener, pollingIntervalMs]);

  return {
    items,
    isInitialLoading,
    isRefreshing,
    errorMessage,
    refresh: loadScreener,
  };
}

export default useScreenerData;
