// src/components/auth/AuthModalShell.tsx
'use client';

import React, { useEffect, useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  authModalShellStyles as styles,
  resolveAuthModalShellThemeStyle,
  webFixedOverlayStyle,
} from './auth-modal-shell.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AuthModalShellProps {
  /** Contrôle l'affichage de la modale. */
  visible: boolean;
  /** Callback déclenché lors de la fermeture (bouton, backdrop ou touche Échap). */
  onClose: () => void;
  /** Titre principal de l'écran d'authentification. */
  title: string;
  /** Sous-titre descriptif affiché sous le titre. */
  subtitle: string;
  /** Message d'erreur global (formulaire ou authentification). */
  error?: string | null;
  /** Libellé optionnel d'action associée à l'erreur (ex. : basculer vers connexion). */
  errorActionLabel?: string;
  /** Callback déclenché au clic sur l'action d'erreur. */
  onErrorAction?: () => void;
  /** Slot optionnel à gauche dans l'en-tête (ex. : bouton retour). */
  leftHeaderSlot?: React.ReactNode;
  /** Contenu du pied de page (liens secondaires, switch login/signup). */
  footer: React.ReactNode;
  /** Surcharge de style optionnelle pour la carte modale. */
  cardStyle?: StyleProp<ViewStyle>;
  /** Champs et boutons d'action principaux du formulaire. */
  children: React.ReactNode;
}

/* ============================================================================
 * Hooks & Sous-composants internes
 * ========================================================================== */

/**
 * Enregistre un écouteur clavier global sur le web pour fermer la modale via Échap.
 */
function useEscapeKeyClose(isActive: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!isActive || Platform.OS !== 'web') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onClose]);
}

interface AuthErrorBannerProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  bannerStyle: ViewStyle;
  textStyle: ViewStyle | object;
  actionTextStyle: ViewStyle | object;
}

/**
 * Bannière d'alerte dédiée aux erreurs d'authentification avec action corrective optionnelle.
 */
const AuthErrorBanner: React.FC<AuthErrorBannerProps> = React.memo(
  ({
    message,
    actionLabel,
    onAction,
    bannerStyle,
    textStyle,
    actionTextStyle,
  }) => (
    <View
      accessibilityRole="alert"
      style={[styles.errorBanner, bannerStyle]}
    >
      <Text style={[styles.errorText, textStyle]}>
        {message}
      </Text>

      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button">
          <Text style={[styles.errorActionText, actionTextStyle]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
);
AuthErrorBanner.displayName = 'AuthErrorBanner';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Coquille modale partagée par les vues d'authentification (connexion / inscription).
 * Utilise un overlay fixe RN Web plutôt que le `Modal` natif afin d'éviter les
 * conflits d'hydratation et de clics sous Next.js.
 */
export const AuthModalShell: React.FC<AuthModalShellProps> = React.memo(
  ({
    visible,
    onClose,
    title,
    subtitle,
    error,
    errorActionLabel,
    onErrorAction,
    leftHeaderSlot,
    footer,
    cardStyle,
    children,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    useEscapeKeyClose(visible, onClose);

    const themed = useMemo(
      () => resolveAuthModalShellThemeStyle(colors, primitives),
      [colors, primitives]
    );

    const keyboardBehavior =
      Platform.OS === 'ios' ? 'padding' : undefined;

    if (!visible) {
      return null;
    }

    return (
      <View
        style={[styles.overlayRoot, webFixedOverlayStyle]}
        accessibilityViewIsModal
      >
        <View style={styles.backdrop}>
          <Pressable
            style={styles.overlayDismiss}
            onPress={onClose}
            accessibilityLabel="Fermer l'arrière-plan"
          />

          <KeyboardAvoidingView
            behavior={keyboardBehavior}
            style={styles.keyboardContainer}
          >
            <View
              style={[
                styles.modalCard,
                themed.modalCardThemeStyle,
                cardStyle,
              ]}
            >
              {/* En-tête : slot gauche optionnel, logo de marque, bouton de fermeture */}
              <View style={styles.header}>
                {leftHeaderSlot ?? <View style={styles.headerSlotPlaceholder} />}

                <BrandLogo width={38} height={24} />

                <Button
                  closeButton
                  variant="ghost"
                  onPress={onClose}
                  accessibilityLabel="Fermer la fenêtre"
                />
              </View>

              {/* Corps : titre, sous-titre, erreur éventuelle et contenu du formulaire */}
              <View style={styles.body}>
                <View style={styles.contentColumn}>
                  <Text style={[styles.title, themed.titleThemeStyle]}>
                    {title}
                  </Text>

                  <Text style={[styles.subtitle, themed.subtitleThemeStyle]}>
                    {subtitle}
                  </Text>

                  {error ? (
                    <AuthErrorBanner
                      message={error}
                      actionLabel={errorActionLabel}
                      onAction={onErrorAction}
                      bannerStyle={themed.errorBannerThemeStyle}
                      textStyle={themed.errorTextThemeStyle}
                      actionTextStyle={themed.errorActionTextThemeStyle}
                    />
                  ) : null}

                  {children}
                </View>
              </View>

              {/* Pied de page */}
              <View style={styles.footer}>{footer}</View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </View>
    );
  }
);
AuthModalShell.displayName = 'AuthModalShell';

export default AuthModalShell;
