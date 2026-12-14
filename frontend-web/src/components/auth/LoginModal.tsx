// src/components/auth/LoginModal.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';

import { AuthModalShell } from './AuthModalShell';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { useAuthStore } from '@/lib/stores/useAuthStore';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  LOGIN_MODAL_CARD_STYLE,
  isValidLoginCredentials,
  loginModalStyles as styles,
  resolveLoginModalThemeStyle,
} from './login-modal.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface LoginModalProps {
  /** Contrôle l'affichage de la modale de connexion. */
  visible: boolean;
  /** Ferme la modale. */
  onClose: () => void;
  /** Déclenché après une authentification réussie. */
  onSuccess: () => void;
  /** Permet de basculer vers la modale d'inscription. */
  onNavigateToSignUp?: () => void;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Modale d'authentification par e-mail et mot de passe pour l'espace
 * NewTrading.
 */
export const LoginModal: React.FC<LoginModalProps> = React.memo(
  ({
    visible,
    onClose,
    onSuccess,
    onNavigateToSignUp,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;
    const { login, isLoading, error, clearError } = useAuthStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Efface l'erreur serveur dès que l'utilisateur modifie ses identifiants
    useEffect(() => {
      if (error) {
        clearError();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [email, password]);

    const resetForm = useCallback(() => {
      setEmail('');
      setPassword('');
      clearError();
    }, [clearError]);

    useEffect(() => {
      if (!visible) {
        setEmail('');
        setPassword('');
      }
    }, [visible]);

    const isValid = useMemo(
      () => isValidLoginCredentials(email, password),
      [email, password]
    );

    const themed = useMemo(
      () => resolveLoginModalThemeStyle(colors, primitives),
      [colors, primitives]
    );

    const handleClose = useCallback(() => {
      resetForm();
      onClose();
    }, [resetForm, onClose]);

    const handleSubmit = useCallback(async () => {
      if (!isValid || isLoading) return;
      try {
        await login({ email: email.trim(), password });
        resetForm();
        onClose();
        onSuccess();
      } catch {
        // L'erreur est déjà exposée par useAuthStore
      }
    }, [isValid, isLoading, login, email, password, resetForm, onClose, onSuccess]);

    const handleSwitchToSignUp = useCallback(() => {
      if (!onNavigateToSignUp) return;
      resetForm();
      onNavigateToSignUp();
    }, [onNavigateToSignUp, resetForm]);

    const submitFooter = useMemo(
      () => (
        <Button
          label="Se connecter"
          variant="primary"
          shape="pill"
          size="md"
          disabled={!isValid}
          loading={isLoading}
          style={styles.submitButton}
          onPress={handleSubmit}
        />
      ),
      [isValid, isLoading, handleSubmit]
    );

    return (
      <AuthModalShell
        visible={visible}
        onClose={handleClose}
        title="Se connecter"
        subtitle="Accédez à votre espace NewTrading"
        error={error}
        cardStyle={LOGIN_MODAL_CARD_STYLE}
        footer={submitFooter}
      >
        <View style={styles.fieldsGap}>
          <InputField
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          <InputField
            placeholder="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />
        </View>

        {onNavigateToSignUp ? (
          <View style={styles.footerLinkRow}>
            <Text style={themed.secondaryTextStyle}>
              Pas encore de compte ?
            </Text>
            <Pressable
              onPress={handleSwitchToSignUp}
              accessibilityRole="button"
            >
              <Text style={[styles.linkText, themed.linkTextThemeStyle]}>
                S&apos;inscrire
              </Text>
            </Pressable>
          </View>
        ) : null}
      </AuthModalShell>
    );
  }
);
LoginModal.displayName = 'LoginModal';

export default LoginModal;
