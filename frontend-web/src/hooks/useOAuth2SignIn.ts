// src/hooks/useOAuth2SignIn.ts
'use client';

import { useCallback, useState } from 'react';
import { httpClient } from '@/lib/api/httpClient';
import { OAuthProvider, useAuthStore } from '@/lib/stores/useAuthStore';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (momentListener?: (notification: {
            isNotDisplayed?: () => boolean;
            isSkippedMoment?: () => boolean;
            getNotDisplayedReason?: () => string;
            getSkippedReason?: () => string;
          }) => void) => void;
          renderButton?: (
            parent: HTMLElement,
            options: {
              type?: 'standard' | 'icon';
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              width?: number;
            }
          ) => void;
        };
      };
    };
    AppleID?: {
      auth?: {
        init: (config: {
          clientId: string;
          scope: string;
          redirectURI: string;
          state?: string;
          nonce?: string;
          usePopup?: boolean;
        }) => void;
        signIn: () => Promise<{
          authorization?: {
            id_token?: string;
            code?: string;
          };
        }>;
      };
    };
  }
}

const PLACEHOLDER_PATTERNS = ['votre-', 'your-', 'placeholder', 'changeme', 'example'];

function isValidOAuthClientId(clientId: string | undefined, provider: OAuthProvider): boolean {
  if (!clientId) return false;
  const normalized = clientId.trim().toLowerCase();
  if (!normalized) return false;
  if (PLACEHOLDER_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return false;
  }
  if (provider === 'GOOGLE') {
    return normalized.endsWith('.apps.googleusercontent.com');
  }
  return normalized.includes('.');
}

function getProviderLabel(provider: OAuthProvider): string {
  return provider === 'GOOGLE' ? 'Google' : 'Apple';
}

function loadExternalScript(src: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Environnement navigateur indisponible.'));
      return;
    }

    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Impossible de joindre le service d’authentification.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Impossible de joindre le service d’authentification.'));
    };
    document.head.appendChild(script);
  });
}

async function ensureOAuthServiceReady(provider: OAuthProvider): Promise<void> {
  const label = getProviderLabel(provider);
  const clientId =
    provider === 'GOOGLE'
      ? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
      : process.env.NEXT_PUBLIC_APPLE_CLIENT_ID;

  // 1. Vérifie que le clientId est réellement configuré avant toute ouverture externe
  if (!isValidOAuthClientId(clientId, provider)) {
    throw new Error(
      `La connexion avec ${label} n'est pas disponible pour le moment. Veuillez utiliser votre adresse e-mail.`
    );
  }

  // 2. Vérifie que le backend API est joignable (sauf si MSW est actif)
  const isMswEnabled = process.env.NEXT_PUBLIC_ENABLE_MSW === 'true';
  if (!isMswEnabled) {
    try {
      await httpClient.options('/auth/oauth2', { timeout: 3000 });
    } catch (err: unknown) {
      // Une erreur réseau (pas de réponse HTTP) signifie que le serveur backend est hors ligne
      const hasHttpResponse =
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        Boolean((err as { response?: unknown }).response);

      if (!hasHttpResponse) {
        throw new Error(
          `Le service d'authentification ${label} est temporairement indisponible. Veuillez réessayer plus tard.`
        );
      }
    }
  }
}

async function requestGoogleIdToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!.trim();

  await loadExternalScript('https://accounts.google.com/gsi/client', 'google-gsi-script');

  const googleId = window.google?.accounts?.id;
  if (!googleId) {
    throw new Error("Le service de connexion Google est actuellement indisponible.");
  }

  return new Promise<string>((resolve, reject) => {
    let settled = false;

    const cleanupContainer = () => {
      const tempEl = document.getElementById('google-oauth-btn-host');
      if (tempEl && tempEl.parentNode) {
        tempEl.parentNode.removeChild(tempEl);
      }
    };

    googleId.initialize({
      client_id: clientId,
      cancel_on_tap_outside: true,
      callback: (response) => {
        if (settled) return;
        settled = true;
        cleanupContainer();
        if (response.credential) {
          resolve(response.credential);
        } else {
          reject(new Error('Aucun jeton Google reçu.'));
        }
      },
    });

    const host = document.createElement('div');
    host.id = 'google-oauth-btn-host';
    host.style.position = 'fixed';
    host.style.left = '-9999px';
    host.style.top = '-9999px';
    document.body.appendChild(host);

    if (googleId.renderButton) {
      googleId.renderButton(host, {
        type: 'standard',
        size: 'large',
        text: 'continue_with',
      });
      const clickable = host.querySelector<HTMLElement>('div[role="button"], button');
      if (clickable) {
        clickable.click();
        return;
      }
    }

    googleId.prompt((notification) => {
      if (settled) return;
      if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
        settled = true;
        cleanupContainer();
        reject(new Error('Connexion Google annulée ou indisponible.'));
      }
    });
  });
}

async function requestAppleIdToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID!.trim();

  await loadExternalScript(
    'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js',
    'apple-js-sdk-script'
  );

  const appleAuth = window.AppleID?.auth;
  if (!appleAuth) {
    throw new Error("Le service de connexion Apple est actuellement indisponible.");
  }

  const redirectURI =
    process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  appleAuth.init({
    clientId,
    scope: 'name email',
    redirectURI,
    usePopup: true,
  });

  const signInResponse = await appleAuth.signIn();
  const idToken = signInResponse?.authorization?.id_token;
  if (!idToken) {
    throw new Error('Aucun jeton Apple reçu.');
  }

  return idToken;
}

export function useOAuth2SignIn() {
  const loginWithOAuth2 = useAuthStore((state) => state.loginWithOAuth2);
  const storeError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const signInWithProvider = useCallback(
    async (provider: OAuthProvider, onSuccess?: () => void) => {
      if (activeProvider) return;
      setLocalError(null);
      clearError();
      setActiveProvider(provider);

      try {
        // Bloque l'ouverture de Google / Apple si la config ou le backend est indisponible
        await ensureOAuthServiceReady(provider);

        const idToken =
          provider === 'GOOGLE'
            ? await requestGoogleIdToken()
            : await requestAppleIdToken();

        await loginWithOAuth2({ provider, token: idToken });
        onSuccess?.();
      } catch (err: unknown) {
        if (err instanceof Error && err.message) {
          setLocalError(err.message);
        } else {
          setLocalError(
            `La connexion avec ${getProviderLabel(provider)} a échoué. Veuillez réessayer.`
          );
        }
      } finally {
        setActiveProvider(null);
      }
    },
    [activeProvider, clearError, loginWithOAuth2]
  );

  return {
    signInWithProvider,
    isOAuthLoading: activeProvider !== null,
    activeProvider,
    oauthError: localError ?? storeError,
    clearOAuthError: () => {
      setLocalError(null);
      clearError();
    },
  };
}
