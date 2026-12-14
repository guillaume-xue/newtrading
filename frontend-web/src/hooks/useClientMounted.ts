// src/hooks/useClientMounted.ts
'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Indique si le composant est monté côté client après l'hydratation SSR.
 * S'appuie sur `useSyncExternalStore` afin d'éviter un appel synchrone à
 * `setState` dans un effet et de garantir la cohérence SSR (`false`) / client (`true`).
 */
export function useClientMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export default useClientMounted;
