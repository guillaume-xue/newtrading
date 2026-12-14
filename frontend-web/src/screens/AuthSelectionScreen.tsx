// src/screens/AuthSelectionScreen.tsx
'use client';

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
} from 'react-native';
import Image from 'next/image';

import Logo from '@/assets/icons/Logo.svg';
import { Button } from '@/components/ui/Button';
import { HDivider } from '@/components/ui/HDivider';
import { SignUpModal } from '@/components/auth/SignUpModal';
import { LoginModal } from '@/components/auth/LoginModal';
import { useOAuth2SignIn } from '@/hooks/useOAuth2SignIn';
import { OAuthProvider } from '@/lib/stores/useAuthStore';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  AuthModalType,
  ResolvedAuthSelectionTheme,
  authSelectionScreenStyles as styles,
  resolveAuthSelectionTheme,
} from './auth-selection-screen.styles';

export type { AuthModalType } from './auth-selection-screen.styles';

export interface AuthSelectionScreenProps {
  /** Mode initial affiché par défaut (`"login"` ou `"signup"`), sans ouvrir la modale au chargement. */
  initialModal?: AuthModalType;
  /** Callback invoqué lorsque le mode actif (`login` / `signup`) change. */
  onModalChange: (modal: AuthModalType) => void;
  /** Callback déclenché après authentification réussie. */
  onAuthSuccess: () => void;
  /** Callback optionnel pour revenir vers l'écran précédent. */
  onBack?: () => void;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface AuthActionsBlockProps {
  isSignUpMode: boolean;
  themed: ResolvedAuthSelectionTheme;
  errorTextColor: string;
  isOAuthLoading: boolean;
  activeProvider: OAuthProvider | null;
  oauthError: string | null;
  onOpenModal: (modal: Exclude<AuthModalType, null>) => void;
  onOAuthSignIn: (provider: OAuthProvider) => void;
}

/** Bloc central : fournisseurs SSO, séparation et action e-mail + mentions légales. */
const AuthActionsBlock: React.FC<AuthActionsBlockProps> = React.memo(
  ({
    isSignUpMode,
    themed,
    errorTextColor,
    isOAuthLoading,
    activeProvider,
    oauthError,
    onOpenModal,
    onOAuthSignIn,
  }) => {
    const handleEmailActionPress = useCallback(() => {
      onOpenModal(isSignUpMode ? 'signup' : 'login');
    }, [isSignUpMode, onOpenModal]);

    const handleApplePress = useCallback(() => {
      onOAuthSignIn('APPLE');
    }, [onOAuthSignIn]);

    const handleGooglePress = useCallback(() => {
      onOAuthSignIn('GOOGLE');
    }, [onOAuthSignIn]);

    return (
      <View style={styles.formSection}>
        <View style={styles.titleFrame}>
          <Text style={[styles.title, themed.titleThemeStyle]}>
            Commencez votre carrière maintenant
          </Text>
        </View>

        <View style={styles.actionsContainer}>
          <Button
            label="Continuer avec Apple"
            variant="outline"
            shape="pill"
            size="md"
            leftIcon="apple"
            style={styles.buttonItem}
            loading={isOAuthLoading && activeProvider === 'APPLE'}
            disabled={isOAuthLoading}
            onPress={handleApplePress}
          />

          <Button
            label="Continuer avec Google"
            variant="outline"
            shape="pill"
            size="md"
            leftIcon="google"
            style={styles.buttonItem}
            loading={isOAuthLoading && activeProvider === 'GOOGLE'}
            disabled={isOAuthLoading}
            onPress={handleGooglePress}
          />

          {oauthError ? (
            <Text
              style={[
                styles.legalNotice,
                { color: errorTextColor, textAlign: 'center' },
              ]}
              accessibilityRole="alert"
            >
              {oauthError}
            </Text>
          ) : null}

          <HDivider label="ou" style={styles.divider} />

          <Button
            label={
              isSignUpMode
                ? 'Créer un compte avec e-mail'
                : 'Se connecter avec e-mail'
            }
            variant="primary"
            shape="pill"
            size="md"
            leftIcon="email"
            style={styles.buttonItem}
            disabled={isOAuthLoading}
            onPress={handleEmailActionPress}
          />

          <View style={styles.conditionContainer}>
            <Text style={[styles.legalNotice, themed.legalNoticeThemeStyle]}>
              En continuant, vous acceptez nos{' '}
              <Text style={[styles.legalBold, themed.legalBoldThemeStyle]}>
                Conditions d’utilisation
              </Text>
              , notre{' '}
              <Text style={[styles.legalBold, themed.legalBoldThemeStyle]}>
                Politique de confidentialité
              </Text>{' '}
              et notre{' '}
              <Text style={[styles.legalBold, themed.legalBoldThemeStyle]}>
                Utilisation des cookies
              </Text>
              .
            </Text>
          </View>
        </View>
      </View>
    );
  }
);
AuthActionsBlock.displayName = 'AuthActionsBlock';

interface AuthSwitchPromptProps {
  isSignUpMode: boolean;
  themed: ResolvedAuthSelectionTheme;
  disabled?: boolean;
  onChangeMode: (modal: Exclude<AuthModalType, null>) => void;
}

/** Pied de sélection permettant de basculer entre connexion et inscription. */
const AuthSwitchPrompt: React.FC<AuthSwitchPromptProps> = React.memo(
  ({ isSignUpMode, themed, disabled = false, onChangeMode }) => {
    const handleSwitchPress = useCallback(() => {
      if (disabled) return;
      onChangeMode(isSignUpMode ? 'login' : 'signup');
    }, [disabled, isSignUpMode, onChangeMode]);

    return (
      <View style={styles.textLogin}>
        <Text style={[styles.loginText, themed.loginTextThemeStyle]}>
          {isSignUpMode
            ? 'Vous avez déjà un compte ?'
            : "Vous n'avez pas encore de compte ?"}
        </Text>
        <Pressable
          onPress={handleSwitchPress}
          disabled={disabled}
          accessibilityRole="button"
        >
          <Text style={[styles.loginLink, themed.loginLinkThemeStyle]}>
            {isSignUpMode ? 'Se connecter' : "S'inscrire"}
          </Text>
        </Pressable>
      </View>
    );
  }
);
AuthSwitchPrompt.displayName = 'AuthSwitchPrompt';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Écran de choix du mode d'authentification (`Connexion` / `Inscription`)
 * ouvrant les modales dédiées sur interaction utilisateur et gérant OAuth2 (Google / Apple).
 */
export const AuthSelectionScreen: React.FC<AuthSelectionScreenProps> =
  React.memo(
    ({
      initialModal = null,
      onModalChange,
      onAuthSuccess,
      onBack,
    }) => {
      const { theme } = useAppTheme();
      const { colors, isDark } = theme;

      const {
        signInWithProvider,
        isOAuthLoading,
        activeProvider,
        oauthError,
        clearOAuthError,
      } = useOAuth2SignIn();

      // Toujours fermée au chargement initial : s'ouvre uniquement au clic sur le bouton e-mail
      const [activeModal, setActiveModal] = useState<AuthModalType>(null);

      const closeModal = useCallback(() => {
        setActiveModal(null);
      }, []);

      // Change le mode (connexion / inscription) sans ouvrir la modale
      const changeAuthMode = useCallback(
        (modal: Exclude<AuthModalType, null>) => {
          clearOAuthError();
          setActiveModal(null);
          onModalChange(modal);
        },
        [clearOAuthError, onModalChange]
      );

      // Ouvre explicitement la modale au clic sur le bouton e-mail
      const openModal = useCallback(
        (modal: Exclude<AuthModalType, null>) => {
          clearOAuthError();
          onModalChange(modal);
          setActiveModal(modal);
        },
        [clearOAuthError, onModalChange]
      );

      const handleOAuthSignIn = useCallback(
        (provider: OAuthProvider) => {
          void signInWithProvider(provider, onAuthSuccess);
        },
        [signInWithProvider, onAuthSuccess]
      );

      const openLoginModal = useCallback(() => {
        openModal('login');
      }, [openModal]);

      const openSignUpModal = useCallback(() => {
        openModal('signup');
      }, [openModal]);

      const themed = useMemo(
        () => resolveAuthSelectionTheme({ colors, isDark }),
        [colors, isDark]
      );

      const errorTextColor = useMemo(() => {
        const palette = colors as unknown as Record<string, string>;
        return (
          palette.danger ??
          palette.error ??
          palette.negative ??
          '#EF4444'
        );
      }, [colors]);

      const isSignUpMode = initialModal === 'signup';

      return (
        <View style={[styles.container, themed.containerThemeStyle]}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              style={styles.backButton}
              hitSlop={12}
              accessibilityRole="button"
              disabled={isOAuthLoading}
            >
              <Text
                style={[styles.backButtonText, themed.backButtonTextThemeStyle]}
              >
                ← Retour
              </Text>
            </Pressable>
          ) : null}

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.sectionLogin}>
              <View style={styles.frame2}>
                <AuthActionsBlock
                  isSignUpMode={isSignUpMode}
                  themed={themed}
                  errorTextColor={errorTextColor}
                  isOAuthLoading={isOAuthLoading}
                  activeProvider={activeProvider}
                  oauthError={oauthError}
                  onOpenModal={openModal}
                  onOAuthSignIn={handleOAuthSignIn}
                />

                <View style={styles.logoFrame}>
                  <Image
                    src={Logo}
                    width={369}
                    height={369}
                    alt="NewTrading Logo"
                    style={themed.logoImageCssStyle}
                    priority
                  />
                </View>
              </View>

              <AuthSwitchPrompt
                isSignUpMode={isSignUpMode}
                themed={themed}
                disabled={isOAuthLoading}
                onChangeMode={changeAuthMode}
              />
            </View>
          </ScrollView>

          <SignUpModal
            visible={activeModal === 'signup'}
            onClose={closeModal}
            onSuccess={onAuthSuccess}
            onNavigateToLogin={openLoginModal}
          />
          <LoginModal
            visible={activeModal === 'login'}
            onClose={closeModal}
            onSuccess={onAuthSuccess}
            onNavigateToSignUp={openSignUpModal}
          />
        </View>
      );
    }
  );
AuthSelectionScreen.displayName = 'AuthSelectionScreen';

export default AuthSelectionScreen;
