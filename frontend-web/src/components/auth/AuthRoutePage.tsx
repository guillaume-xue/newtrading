// src/components/auth/AuthRoutePage.tsx
'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  AuthSelectionScreen,
  AuthModalType,
} from '@/screens/AuthSelectionScreen';

/* ============================================================================
 * Types & Constantes de routage
 * ========================================================================== */

export type AuthRouteMode = 'login' | 'signup';

export interface AuthRoutePageProps {
  /** Mode d'authentification actif correspondant à la route courante. */
  mode: AuthRouteMode;
}

const AUTH_ROUTE_PATHS: Record<AuthRouteMode, string> = {
  login: '/login',
  signup: '/signup',
};

const HOME_ROUTE_PATH = '/';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Orchestre la navigation App Router entre `/login`, `/signup` et `/` en
 * s'appuyant sur `AuthSelectionScreen`.
 */
export const AuthRoutePage: React.FC<AuthRoutePageProps> = React.memo(
  ({ mode }) => {
    const router = useRouter();

    const handleModalChange = useCallback(
      (modal: AuthModalType) => {
        if (modal !== 'login' && modal !== 'signup') {
          return;
        }
        if (modal !== mode) {
          router.push(AUTH_ROUTE_PATHS[modal]);
        }
      },
      [mode, router]
    );

    const handleNavigateHome = useCallback(() => {
      router.push(HOME_ROUTE_PATH);
    }, [router]);

    return (
      <AuthSelectionScreen
        initialModal={mode}
        onModalChange={handleModalChange}
        onAuthSuccess={handleNavigateHome}
        onBack={handleNavigateHome}
      />
    );
  }
);
AuthRoutePage.displayName = 'AuthRoutePage';

export default AuthRoutePage;
