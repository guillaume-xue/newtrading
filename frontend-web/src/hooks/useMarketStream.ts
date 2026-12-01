// src/hooks/useMarketStream.ts
'use client';

import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';

import { tokenStorage } from '@/lib/auth/tokenStorage';
import { QuoteModel } from '@/lib/api/marketApi';

export type StreamStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED';

export interface UseMarketStreamProps {
  /** Symbole boursier ou crypto à écouter sur `/topic/market/{SYMBOL}`. */
  symbol: string;
  /** Callback invoqué à chaque nouvelle cotation reçue sur le topic STOMP. */
  onPriceUpdate: (quote: QuoteModel) => void;
  /** Active ou suspend l'abonnement WebSocket/STOMP (par défaut `true`). */
  enabled?: boolean;
}

/**
 * Gère la connexion STOMP/WebSocket vers le flux de cotations temps réel d'un
 * actif, avec reconnexion automatique et mise à jour non intrusive du handler.
 */
export const useMarketStream = ({
  symbol,
  onPriceUpdate,
  enabled = true,
}: UseMarketStreamProps): { status: StreamStatus } => {
  const stompClientRef = useRef<Client | null>(null);
  const [rawStatus, setRawStatus] = useState<StreamStatus>('DISCONNECTED');
  const onPriceUpdateRef = useRef(onPriceUpdate);

  // Maintient la référence à jour sans forcer la réinstanciation du WebSocket
  useEffect(() => {
    onPriceUpdateRef.current = onPriceUpdate;
  }, [onPriceUpdate]);

  useEffect(() => {
    if (!enabled || !symbol) {
      return;
    }

    const cleanSymbol = symbol.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (!cleanSymbol) {
      return;
    }

    const token = tokenStorage.get();

    // Résolution dynamique de l'hôte pour éviter le blocage cross-origin de Safari
    const host =
      typeof window !== 'undefined' ? window.location.hostname : '127.0.0.1';
    const wsUrl =
      process.env.NEXT_PUBLIC_WS_URL || `ws://${host}:8080/ws`;

    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let isDisposed = false;

    const client = new Client({
      brokerURL: wsUrl,
      connectHeaders: headers,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      beforeConnect: () => {
        if (!isDisposed) {
          setRawStatus('CONNECTING');
        }
      },
      onConnect: () => {
        if (isDisposed) return;
        setRawStatus('CONNECTED');
        client.subscribe(`/topic/market/${cleanSymbol}`, (message) => {
          if (!message.body || isDisposed) return;
          try {
            const quote: QuoteModel = JSON.parse(message.body);
            onPriceUpdateRef.current(quote);
          } catch (err) {
            console.error('Erreur de parsing WebSocket quote :', err);
          }
        });
      },
      onDisconnect: () => {
        if (!isDisposed) {
          setRawStatus('DISCONNECTED');
        }
      },
      onWebSocketClose: () => {
        if (!isDisposed) {
          setRawStatus('DISCONNECTED');
        }
      },
      onStompError: (frame) => {
        if (!isDisposed) {
          setRawStatus('DISCONNECTED');
        }
        console.error(
          'Erreur STOMP :',
          frame.headers['message'],
          frame.body
        );
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      isDisposed = true;
      if (stompClientRef.current) {
        void stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };
  }, [symbol, enabled]);

  const status: StreamStatus =
    !enabled || !symbol ? 'DISCONNECTED' : rawStatus;

  return { status };
};

export default useMarketStream;
