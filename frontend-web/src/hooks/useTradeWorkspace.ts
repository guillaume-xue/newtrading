// src/hooks/useTradeWorkspace.ts
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { ChartTool } from '@/components/market/components/ChartToolbar';
import {
  DEFAULT_REPLAY_SPEED_MS,
  ReplaySpeedMs,
} from '@/components/market/components/bar-replay-overlay.styles';
import { tradeApi, PnLData } from '@/lib/api/tradeApi';
import { QuoteModel } from '@/lib/api/marketApi';
import { useMarketStream, StreamStatus } from '@/hooks/useMarketStream';
import { TimeRange } from '@/types/timeRange';
import { formatCashBalance } from '@/utils/marketFormatters';

export type RightWorkspaceTab = 'order' | 'alerts' | null;

const DEFAULT_AVAILABLE_BALANCE = 100000.0;

/** Nettoie et normalise un symbole d'actif provenant de l'URL ou du champ recherche. */
function sanitizeSymbol(rawSymbol: string | null): string {
  const cleaned = (rawSymbol ?? 'AAPL')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase();
  return cleaned.length > 0 ? cleaned : 'AAPL';
}

/**
 * Hook principal de l'espace de trading (`/trade`) : synchronise le symbole
 * actif, le graphique, les panneaux latéraux, les alertes, le solde et le
 * flux de cotation temps réel STOMP.
 */
export function useTradeWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const symbol = useMemo(
    () => sanitizeSymbol(searchParams.get('symbol')),
    [searchParams]
  );

  // État de navigation & outils graphiques
  const [syncedSymbol, setSyncedSymbol] = useState<string>(symbol);
  const [searchValue, setSearchValue] = useState<string>(symbol);
  const [activeTool, setActiveTool] = useState<ChartTool>('crosshair');
  const [selectedRange, setSelectedRange] = useState<TimeRange>('3M');
  const [chartType, setChartType] = useState<'candlestick' | 'area'>(
    'candlestick'
  );
  const [isReplayMode, setIsReplayMode] = useState(false);
  const [isReplaySelecting, setIsReplaySelecting] = useState(false);
  const [isReplayPlaying, setIsReplayPlaying] = useState(false);
  const [replaySpeedMs, setReplaySpeedMs] = useState<ReplaySpeedMs>(
    DEFAULT_REPLAY_SPEED_MS
  );
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayTotalCandles, setReplayTotalCandles] = useState(0);
  const [chartAreaBounds, setChartAreaBounds] = useState({
    width: 0,
    height: 0,
  });

  // État des panneaux latéraux & modales
  const [activeRightTab, setActiveRightTab] =
    useState<RightWorkspaceTab>('order');
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertRefreshToken, setAlertRefreshToken] = useState(0);

  // État portefeuille & cotation live
  const [pnlData, setPnlData] = useState<PnLData | null>(null);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [priceChangePercent, setPriceChangePercent] = useState<number>(0);
  const [baselinePrice, setBaselinePrice] = useState<number>(0);
  const [latestLiveQuote, setLatestLiveQuote] = useState<QuoteModel | null>(
    null
  );

  // Réinitialise la recherche et la cotation courante lors d'un changement de symbole
  if (syncedSymbol !== symbol) {
    setSyncedSymbol(symbol);
    setSearchValue(symbol);
    setBaselinePrice(0);
    setLatestLiveQuote(null);
  }

  const fetchPortfolio = useCallback(async () => {
    try {
      const data = await tradeApi.getPnL();
      setPnlData(data);
    } catch {
      // Conservation du dernier état connu en cas d'échec transitoire
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    void tradeApi
      .getPnL()
      .then((data) => {
        if (isMounted) setPnlData(data);
      })
      .catch(() => {});

    const handleExternalPortfolioUpdate = () => {
      void fetchPortfolio();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(
        'portfolio:updated',
        handleExternalPortfolioUpdate
      );
    }

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener(
          'portfolio:updated',
          handleExternalPortfolioUpdate
        );
      }
    };
  }, [fetchPortfolio]);

  // Mise à jour du prix depuis l'historique initial du graphique
  const handleChartPriceChange = useCallback(
    (price: number, basePrice?: number) => {
      if (!Number.isFinite(price) || price <= 0) return;

      setCurrentPrice(price);

      if (basePrice && basePrice > 0) {
        setBaselinePrice(basePrice);
        setPriceChangePercent(((price - basePrice) / basePrice) * 100);
        return;
      }

      setBaselinePrice((prevBase) => {
        if (prevBase > 0) {
          setPriceChangePercent(((price - prevBase) / prevBase) * 100);
        }
        return prevBase;
      });
    },
    []
  );

  // Réception unique du flux temps réel STOMP pour le workspace
  const handlePriceUpdate = useCallback((quote: QuoteModel) => {
    if (!quote || quote.price == null) return;
    const numericPrice = Number(quote.price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return;

    setLatestLiveQuote(quote);
    setCurrentPrice(numericPrice);

    if (
      quote.changePercent != null &&
      Number.isFinite(Number(quote.changePercent))
    ) {
      setPriceChangePercent(Number(quote.changePercent));
    } else {
      setBaselinePrice((prevBase) => {
        if (prevBase > 0) {
          setPriceChangePercent(
            ((numericPrice - prevBase) / prevBase) * 100
          );
        }
        return prevBase;
      });
    }
  }, []);

  const { status: streamStatus }: { status: StreamStatus } = useMarketStream({
    symbol,
    onPriceUpdate: handlePriceUpdate,
    enabled: true,
  });

  const toggleChartType = useCallback(() => {
    setChartType((prev) =>
      prev === 'candlestick' ? 'area' : 'candlestick'
    );
  }, []);

  const toggleRightPanel = useCallback(
    (panel: Exclude<RightWorkspaceTab, null>) => {
      setActiveRightTab((current) => (current === panel ? null : panel));
    },
    []
  );

  const openAlertsPanel = useCallback(() => {
    setActiveRightTab('alerts');
  }, []);

  const handleChartAreaLayout = useCallback((width: number, height: number) => {
    if (width <= 0 || height <= 0) return;
    setChartAreaBounds((prev) =>
      prev.width === width && prev.height === height
        ? prev
        : { width, height }
    );
  }, []);

  const handleSearchChange = useCallback(
    (nextValue: string) => {
      setSearchValue(nextValue);
      const cleaned = sanitizeSymbol(nextValue);
      if (cleaned && cleaned !== symbol) {
        router.push(`/trade?symbol=${encodeURIComponent(cleaned)}`);
      }
    },
    [router, symbol]
  );

  const triggerAlertsRefresh = useCallback(() => {
    setAlertRefreshToken((prev) => prev + 1);
  }, []);

  const availableBalance =
    pnlData?.currentBalance ?? DEFAULT_AVAILABLE_BALANCE;
  const formattedBalance = useMemo(
    () => formatCashBalance(availableBalance),
    [availableBalance]
  );

  const toggleReplayMode = useCallback(() => {
    setIsReplayMode((prev) => {
      const next = !prev;
      setIsReplayPlaying(false);
      setIsReplaySelecting(next);
      if (next && replayTotalCandles > 0) {
        setReplayIndex(Math.max(0, Math.floor(replayTotalCandles / 2)));
      }
      return next;
    });
  }, [replayTotalCandles]);

  const commitReplayCut = useCallback((index: number) => {
    setReplayIndex(index);
    setIsReplaySelecting(false);
  }, []);

  const handleReplayHistoryLoad = useCallback((totalCandles: number) => {
    setReplayTotalCandles(totalCandles);
    setIsReplayPlaying(false);
    setIsReplaySelecting(false);
    setReplayIndex(totalCandles > 0 ? Math.max(0, Math.floor(totalCandles / 2)) : 0);
  }, []);

  const toggleReplayPlay = useCallback(() => {
    if (replayTotalCandles <= 0) return;
    setIsReplayPlaying((prev) => {
      if (!prev && replayIndex >= replayTotalCandles - 1) {
        setReplayIndex(0);
      }
      return !prev;
    });
  }, [replayIndex, replayTotalCandles]);

  const stepReplayForward = useCallback(() => {
    if (replayTotalCandles <= 0) return;
    setIsReplayPlaying(false);
    setReplayIndex((prev) => Math.min(replayTotalCandles - 1, prev + 1));
  }, [replayTotalCandles]);

  const stepReplayBackward = useCallback(() => {
    if (replayTotalCandles <= 0) return;
    setIsReplayPlaying(false);
    setReplayIndex((prev) => Math.max(0, prev - 1));
  }, [replayTotalCandles]);

  useEffect(() => {
    if (!isReplayMode || !isReplayPlaying || replayTotalCandles <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev >= replayTotalCandles - 1) {
          setIsReplayPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, replaySpeedMs);

    return () => clearInterval(timer);
  }, [isReplayMode, isReplayPlaying, replaySpeedMs, replayTotalCandles]);

  return {
    symbol,
    searchValue,
    activeTool,
    setActiveTool,
    selectedRange,
    setSelectedRange,
    chartType,
    toggleChartType,
    isReplayMode,
    isReplaySelecting,
    toggleReplayMode,
    commitReplayCut,
    isReplayPlaying,
    replaySpeedMs,
    setReplaySpeedMs,
    replayIndex,
    setReplayIndex,
    replayTotalCandles,
    toggleReplayPlay,
    stepReplayForward,
    stepReplayBackward,
    handleReplayHistoryLoad,
    chartAreaBounds,
    handleChartAreaLayout,
    activeRightTab,
    toggleRightPanel,
    openAlertsPanel,
    isAlertModalOpen,
    setIsAlertModalOpen,
    alertRefreshToken,
    triggerAlertsRefresh,
    currentPrice,
    baselinePrice,
    priceChangePercent,
    latestLiveQuote,
    streamStatus,
    availableBalance,
    formattedBalance,
    fetchPortfolio,
    handleChartPriceChange,
    handleSearchChange,
  };
}

export default useTradeWorkspace;
