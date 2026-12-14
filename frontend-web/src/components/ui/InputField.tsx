// src/components/ui/InputField.tsx
'use client';

import React, {
  ComponentRef,
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  Pressable,
  Animated,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  createFloatingLabelAnimation,
  inputFieldStyles as styles,
  resolveInputFieldThemeStyle,
} from './input-field.styles';

/* ============================================================================
 * Types publics & internes
 * ========================================================================== */

export interface InputFieldProps extends TextInputProps {
  /** Libellé flottant affiché au-dessus ou au centre du champ. */
  label?: string;
  /** Active l'état d'erreur ou fournit directement le message d'erreur. */
  error?: boolean | string;
  /** Message d'erreur affiché sous le champ lorsque l'état d'erreur est actif. */
  errorMessage?: string;
  /** Suffixe textuel (ex. symbole devise) ou composant custom à droite. */
  suffix?: string | React.ReactNode;
}

type TextInputInstance = ComponentRef<typeof TextInput>;
type TextInputFocusHandler = NonNullable<TextInputProps['onFocus']>;
type TextInputBlurHandler = NonNullable<TextInputProps['onBlur']>;
type TextInputFocusParam = Parameters<TextInputFocusHandler>[0];
type TextInputBlurParam = Parameters<TextInputBlurHandler>[0];

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Champ de saisie avec label flottant animé, gestion des états de focus/erreur,
 * suffixe optionnel et compatibilité contrôlée / non contrôlée.
 */
export const InputField: React.FC<InputFieldProps> = React.memo(
  ({
    label,
    value,
    defaultValue,
    placeholder,
    error = false,
    errorMessage,
    suffix,
    style,
    onFocus,
    onBlur,
    onChangeText,
    ...props
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const [isFocused, setIsFocused] = useState(false);
    const [internalValue, setInternalValue] = useState<string>(
      String((value !== undefined ? value : defaultValue) ?? '')
    );
    const inputRef = useRef<TextInputInstance>(null);

    // Synchronise l'état interne lorsque `value` est piloté ou réinitialisé par le parent
    useEffect(() => {
      if (value !== undefined) {
        setInternalValue(String(value));
      }
    }, [value]);

    const currentText =
      value !== undefined ? String(value) : internalValue;
    const isFilled = currentText.length > 0;
    const isFloating = isFocused || isFilled;

    const animatedValue = useRef(
      new Animated.Value(isFloating ? 1 : 0)
    ).current;

    useEffect(() => {
      Animated.timing(animatedValue, {
        toValue: isFloating ? 1 : 0,
        duration: 180,
        useNativeDriver: false,
      }).start();
    }, [isFloating, animatedValue]);

    const floatingAnimation = useMemo(
      () => createFloatingLabelAnimation(animatedValue),
      [animatedValue]
    );

    const handleChangeText = useCallback(
      (text: string) => {
        if (value === undefined) {
          setInternalValue(text);
        }
        onChangeText?.(text);
      },
      [value, onChangeText]
    );

    const handleContainerPress = useCallback(() => {
      inputRef.current?.focus();
    }, []);

    const handleFocus = useCallback(
      (e: TextInputFocusParam) => {
        setIsFocused(true);
        onFocus?.(e);
      },
      [onFocus]
    );

    const handleBlur = useCallback(
      (e: TextInputBlurParam) => {
        setIsFocused(false);
        onBlur?.(e);
      },
      [onBlur]
    );

    const hasError = Boolean(error) || Boolean(errorMessage);
    const resolvedErrorMessage =
      typeof error === 'string' ? error : errorMessage;

    const themed = useMemo(
      () =>
        resolveInputFieldThemeStyle(hasError, isFocused, colors, primitives),
      [hasError, isFocused, colors, primitives]
    );

    const effectiveLabel = label || placeholder;
    const resolvedPlaceholder =
      effectiveLabel && placeholder === effectiveLabel ? undefined : placeholder;

    return (
      <View style={styles.outerContainer}>
        <Pressable
          onPress={handleContainerPress}
          accessibilityRole="none"
          style={[styles.container, themed.containerStyle]}
        >
          <View style={styles.inputWrapper}>
            {effectiveLabel ? (
              <Animated.Text
                style={[
                  styles.floatingLabel,
                  {
                    top: floatingAnimation.top,
                    fontSize: floatingAnimation.fontSize,
                    color: themed.labelColor,
                  },
                ]}
                numberOfLines={1}
              >
                {effectiveLabel}
              </Animated.Text>
            ) : null}

            <TextInput
              ref={inputRef}
              value={value}
              defaultValue={defaultValue}
              placeholder={resolvedPlaceholder}
              onChangeText={handleChangeText}
              aria-invalid={hasError}
              placeholderTextColor={themed.placeholderTextColor}
              style={[
                styles.input,
                { color: themed.inputTextColor },
                effectiveLabel ? styles.inputShifted : undefined,
                style,
                styles.webInputReset,
              ]}
              onFocus={handleFocus}
              onBlur={handleBlur}
              {...props}
            />
          </View>

          {suffix ? (
            <View style={styles.suffixContainer}>
              {typeof suffix === 'string' ? (
                <Text
                  style={[
                    styles.suffixText,
                    { color: themed.suffixTextColor },
                  ]}
                >
                  {suffix}
                </Text>
              ) : (
                suffix
              )}
            </View>
          ) : null}
        </Pressable>

        {hasError && resolvedErrorMessage ? (
          <Text
            accessibilityRole="alert"
            style={[
              styles.errorMessage,
              { color: themed.errorTextColor },
            ]}
          >
            {resolvedErrorMessage}
          </Text>
        ) : null}
      </View>
    );
  }
);
InputField.displayName = 'InputField';

export default InputField;
