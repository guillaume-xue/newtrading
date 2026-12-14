// src/components/auth/AuthProvider.tsx
'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/useAuthStore';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AuthProviderProps {
  /** Sous-arbre applicatif enveloppé par le contexte d'authentification. */
  children: React.ReactNode;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Initialise l'état d'authentification au montage du client (hydratation de la
 * session / vérification du jeton) sans ajouter de nœud DOM supplémentaire.
 */
export const AuthProvider: React.FC<AuthProviderProps> = React.memo(
  ({ children }) => {
    const initialize = useAuthStore((state) => state.initialize);

    useEffect(() => {
      void initialize();
    }, [initialize]);

    return <>{children}</>;
  }
);
AuthProvider.displayName = 'AuthProvider';

export default AuthProvider;
