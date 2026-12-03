// src/components/auth/SignUpModal.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';

import { AuthModalShell } from './AuthModalShell';
import { PasswordStrengthChecklist } from './PasswordStrengthChecklist';
import { evaluatePasswordRules, PasswordRuleResult } from './passwordRules';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { httpClient } from '@/lib/api/httpClient';
import { tokenStorage } from '@/lib/auth/tokenStorage';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  SignUpStep,
  isValidPasswordMatch,
  isValidSignUpEmail,
  resolveRegisterErrorState,
  resolveSignUpModalThemeStyle,
  signUpModalStyles as styles,
} from './sign-up-modal.styles';

export type { SignUpStep } from './sign-up-modal.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface SignUpModalProps {
  /** Contrôle l'affichage de la modale d'inscription. */
  visible: boolean;
  /** Ferme la modale. */
  onClose: () => void;
  /** Déclenché après la création réussie du compte. */
  onSuccess: () => void;
  /** Permet de basculer vers la modale de connexion. */
  onNavigateToLogin?: () => void;
}

/* ============================================================================
 * Sous-composants d'étape
 * ========================================================================== */

interface SignUpEmailStepProps {
  email: string;
  hasEmailError: boolean;
  onChangeEmail: (value: string) => void;
  onSubmit: () => void;
}

const SignUpEmailStep: React.FC<SignUpEmailStepProps> = React.memo(
  ({ email, hasEmailError, onChangeEmail, onSubmit }) => (
    <InputField
      placeholder="E-mail"
      value={email}
      onChangeText={onChangeEmail}
      keyboardType="email-address"
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="done"
      onSubmitEditing={onSubmit}
      error={hasEmailError}
    />
  )
);
SignUpEmailStep.displayName = 'SignUpEmailStep';

interface SignUpPasswordStepProps {
  password: string;
  confirmPassword: string;
  showPassword: boolean;
  isPasswordMatching: boolean;
  passwordRules: PasswordRuleResult[];
  togglePwdTextStyle: TextStyle;
  onChangePassword: (value: string) => void;
  onChangeConfirmPassword: (value: string) => void;
  onToggleShowPassword: () => void;
  onSubmit: () => void;
}

import type { TextStyle } from 'react-native';

const SignUpPasswordStep: React.FC<SignUpPasswordStepProps> = React.memo(
  ({
    password,
    confirmPassword,
    showPassword,
    isPasswordMatching,
    passwordRules,
    togglePwdTextStyle,
    onChangePassword,
    onChangeConfirmPassword,
    onToggleShowPassword,
    onSubmit,
  }) => {
    const showMismatchError = confirmPassword.length > 0 && !isPasswordMatching;

    const visibilityToggle = useMemo(
      () => (
        <Pressable
          onPress={onToggleShowPassword}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Text style={[styles.togglePwdText, togglePwdTextStyle]}>
            {showPassword ? 'Masquer' : 'Afficher'}
          </Text>
        </Pressable>
      ),
      [showPassword, togglePwdTextStyle, onToggleShowPassword]
    );

    return (
      <View style={styles.fieldsGap}>
        <InputField
          placeholder="Mot de passe"
          value={password}
          onChangeText={onChangePassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          suffix={visibilityToggle}
        />

        <PasswordStrengthChecklist password={password} rules={passwordRules} />

        <InputField
          placeholder="Confirmer le mot de passe"
          value={confirmPassword}
          onChangeText={onChangeConfirmPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          error={showMismatchError}
          errorMessage={
            showMismatchError
              ? 'Les mots de passe ne correspondent pas.'
              : undefined
          }
        />
      </View>
    );
  }
);
SignUpPasswordStep.displayName = 'SignUpPasswordStep';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Modale d'inscription en deux étapes (`email` puis définition et validation
 * du mot de passe) pour créer un compte NewTrading.
 */
export const SignUpModal: React.FC<SignUpModalProps> = React.memo(
  ({
    visible,
    onClose,
    onSuccess,
    onNavigateToLogin,
  }) => {
    const { theme } = useAppTheme();
    const { colors } = theme;

    const [step, setStep] = useState<SignUpStep>('email');
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [isEmailAlreadyExists, setIsEmailAlreadyExists] = useState(false);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const resetForm = useCallback(() => {
      setStep('email');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setApiError(null);
      setIsEmailAlreadyExists(false);
    }, []);

    useEffect(() => {
      if (!visible) {
        resetForm();
      }
    }, [visible, resetForm]);

    const handleFieldChange = useCallback(
      (setter: (value: string) => void) => (value: string) => {
        setter(value);
        setApiError(null);
        setIsEmailAlreadyExists(false);
      },
      []
    );

    const handleEmailChange = useMemo(
      () => handleFieldChange(setEmail),
      [handleFieldChange]
    );
    const handlePasswordChange = useMemo(
      () => handleFieldChange(setPassword),
      [handleFieldChange]
    );
    const handleConfirmPasswordChange = useMemo(
      () => handleFieldChange(setConfirmPassword),
      [handleFieldChange]
    );

    const isEmailValid = useMemo(() => isValidSignUpEmail(email), [email]);

    const passwordRules = useMemo(
      () => evaluatePasswordRules(password),
      [password]
    );

    const isPasswordStrong = useMemo(
      () => passwordRules.every((rule) => rule.valid),
      [passwordRules]
    );

    const isPasswordMatching = useMemo(
      () => isValidPasswordMatch(password, confirmPassword),
      [password, confirmPassword]
    );

    const canContinue =
      step === 'email' ? isEmailValid : isPasswordStrong && isPasswordMatching;

    const themed = useMemo(
      () => resolveSignUpModalThemeStyle(colors),
      [colors]
    );

    const handleClose = useCallback(() => {
      resetForm();
      onClose();
    }, [resetForm, onClose]);

    const handleNavigateToLogin = useCallback(() => {
      if (!onNavigateToLogin) return;
      resetForm();
      onNavigateToLogin();
    }, [onNavigateToLogin, resetForm]);

    const handleBackToEmailStep = useCallback(() => {
      setStep('email');
    }, []);

    const handleToggleShowPassword = useCallback(() => {
      setShowPassword((prev) => !prev);
    }, []);

    const handleNext = useCallback(async () => {
      if (!canContinue || loading) return;

      if (step === 'email') {
        setStep('pwd');
        return;
      }

      setLoading(true);
      setApiError(null);

      try {
        const response = await httpClient.post('/auth/register', {
          email: email.trim().toLowerCase(),
          password,
        });

        const jwt = response?.data?.accessToken ?? response?.data?.token;
        if (jwt) {
          tokenStorage.set(jwt);
        }

        resetForm();
        onClose();
        onSuccess();
      } catch (error: unknown) {
        const resolvedError = resolveRegisterErrorState(error);
        setApiError(resolvedError.message);
        setIsEmailAlreadyExists(resolvedError.emailExists);
        if (resolvedError.shouldReturnToEmailStep) {
          setStep('email');
        }
      } finally {
        setLoading(false);
      }
    }, [canContinue, loading, step, email, password, resetForm, onClose, onSuccess]);

    const leftHeaderSlot = useMemo(() => {
      if (step !== 'pwd') return undefined;
      return (
        <Pressable
          onPress={handleBackToEmailStep}
          style={styles.backButton}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Retour à l'étape e-mail"
        >
          <Text style={[styles.backArrow, themed.backArrowThemeStyle]}>←</Text>
        </Pressable>
      );
    }, [step, handleBackToEmailStep, themed.backArrowThemeStyle]);

    const footerButton = useMemo(
      () => (
        <Button
          label={step === 'email' ? 'Continuer' : "S'inscrire"}
          variant="primary"
          shape="pill"
          size="md"
          disabled={!canContinue}
          loading={loading}
          style={styles.continueButton}
          onPress={handleNext}
        />
      ),
      [step, canContinue, loading, handleNext]
    );

    return (
      <AuthModalShell
        visible={visible}
        onClose={handleClose}
        title={step === 'email' ? 'Créer un compte' : 'Sécuriser votre compte'}
        subtitle={
          step === 'email'
            ? 'Saisissez votre e-mail pour commencer.'
            : 'Définissez un mot de passe conforme aux règles de sécurité.'
        }
        error={apiError}
        errorActionLabel={isEmailAlreadyExists ? 'Se connecter ?' : undefined}
        onErrorAction={isEmailAlreadyExists ? handleNavigateToLogin : undefined}
        leftHeaderSlot={leftHeaderSlot}
        footer={footerButton}
      >
        {step === 'email' ? (
          <SignUpEmailStep
            email={email}
            hasEmailError={Boolean(apiError && isEmailAlreadyExists)}
            onChangeEmail={handleEmailChange}
            onSubmit={handleNext}
          />
        ) : (
          <SignUpPasswordStep
            password={password}
            confirmPassword={confirmPassword}
            showPassword={showPassword}
            isPasswordMatching={isPasswordMatching}
            passwordRules={passwordRules}
            togglePwdTextStyle={themed.togglePwdTextThemeStyle}
            onChangePassword={handlePasswordChange}
            onChangeConfirmPassword={handleConfirmPasswordChange}
            onToggleShowPassword={handleToggleShowPassword}
            onSubmit={handleNext}
          />
        )}
      </AuthModalShell>
    );
  }
);
SignUpModal.displayName = 'SignUpModal';

export default SignUpModal;
