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
  onOpenModal: (modal: Exclude<AuthModalType, null>) => void;
}

/** Bloc central : fournisseurs SSO, séparation et action e-mail + mentions légales. */
const AuthActionsBlock: React.FC<AuthActionsBlockProps> = React.memo(
  ({ isSignUpMode, themed, onOpenModal }) => {
    const handleEmailActionPress = useCallback(() => {
      onOpenModal(isSignUpMode ? 'signup' : 'login');
    }, [isSignUpMode, onOpenModal]);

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
            onPress={() => {}}
          />

          <Button
            label="Continuer avec Google"
            variant="outline"
            shape="pill"
            size="md"
            leftIcon="google"
            style={styles.buttonItem}
            onPress={() => {}}
          />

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
  onChangeMode: (modal: Exclude<AuthModalType, null>) => void;
}

/** Pied de sélection permettant de basculer entre connexion et inscription. */
const AuthSwitchPrompt: React.FC<AuthSwitchPromptProps> = React.memo(
  ({ isSignUpMode, themed, onChangeMode }) => {
    const handleSwitchPress = useCallback(() => {
      onChangeMode(isSignUpMode ? 'login' : 'signup');
    }, [isSignUpMode, onChangeMode]);

    return (
      <View style={styles.textLogin}>
        <Text style={[styles.loginText, themed.loginTextThemeStyle]}>
          {isSignUpMode
            ? 'Vous avez déjà un compte ?'
            : 'Vous n&apos;avez pas encore de compte ?'}
        </Text>
        <Pressable onPress={handleSwitchPress} accessibilityRole="button">
          <Text style={[styles.loginLink, themed.loginLinkThemeStyle]}>
            {isSignUpMode ? 'Se connecter' : 'S&apos;inscrire'}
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
 * ouvrant les modales dédiées sur interaction utilisateur.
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

      // Toujours fermée au chargement initial : s'ouvre uniquement au clic sur le bouton e-mail
      const [activeModal, setActiveModal] = useState<AuthModalType>(null);

      const closeModal = useCallback(() => {
        setActiveModal(null);
      }, []);

      // Change le mode (connexion / inscription) sans ouvrir la modale
      const changeAuthMode = useCallback(
        (modal: Exclude<AuthModalType, null>) => {
          setActiveModal(null);
          onModalChange(modal);
        },
        [onModalChange]
      );

      // Ouvre explicitement la modale au clic sur le bouton e-mail
      const openModal = useCallback(
        (modal: Exclude<AuthModalType, null>) => {
          onModalChange(modal);
          setActiveModal(modal);
        },
        [onModalChange]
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

      const isSignUpMode = initialModal === 'signup';

      return (
        <View style={[styles.container, themed.containerThemeStyle]}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              style={styles.backButton}
              hitSlop={12}
              accessibilityRole="button"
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
                  onOpenModal={openModal}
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
