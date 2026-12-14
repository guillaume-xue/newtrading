// src/components/ui/SearchBar.tsx
'use client';

import React, {
  ComponentRef,
  useState,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  TextInput,
  Pressable,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import SearchIcon from '@/assets/icons/search.svg';
import CrossIcon from '@/assets/icons/cross.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  SearchBarSize,
  resolveSearchBarThemeStyle,
  searchBarStyles as styles,
} from './search-bar.styles';

export type { SearchBarSize } from './search-bar.styles';

/* ============================================================================
 * Types publics & internes
 * ========================================================================== */

export interface SearchBarProps extends Omit<TextInputProps, 'style'> {
  /** Taille compacte (`sm`) ou standard (`md`). */
  size?: SearchBarSize;
  /** Styles additionnels appliqués au conteneur de la barre de recherche. */
  style?: StyleProp<ViewStyle>;
  /** Affiche ou masque le bouton d'effacement lorsqu'une valeur est saisie. */
  showClearIcon?: boolean;
  /** Callback déclenché après l'effacement de la saisie. */
  onClear?: () => void;
}

type TextInputInstance = ComponentRef<typeof TextInput>;
type TextInputFocusParam = Parameters<NonNullable<TextInputProps['onFocus']>>[0];
type TextInputBlurParam = Parameters<NonNullable<TextInputProps['onBlur']>>[0];

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Barre de recherche pillule adaptative au thème clair/sombre, avec icône de
 * recherche, bouton d'effacement rapide et deux formats (`sm` et `md`).
 */
export const SearchBar: React.FC<SearchBarProps> = React.memo(
  ({
    value,
    onChangeText,
    size = 'md',
    placeholder = 'Rechercher...',
    showClearIcon = true,
    onClear,
    style,
    onFocus,
    onBlur,
    ...props
  }) => {
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<TextInputInstance>(null);

    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const shouldDisplayClear =
      showClearIcon && Boolean(value && value.length > 0);
    const searchIconSize = size === 'md' ? 16 : 12;

    const themed = useMemo(
      () =>
        resolveSearchBarThemeStyle(size, isFocused, isDark, colors, primitives),
      [size, isFocused, isDark, colors, primitives]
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

    const handleClearPress = useCallback(() => {
      onChangeText?.('');
      onClear?.();
      inputRef.current?.focus();
    }, [onChangeText, onClear]);

    return (
      <Pressable
        onPress={handleContainerPress}
        accessibilityRole="search"
        style={[styles.container, styles[size], themed.containerStyle, style]}
      >
        <Image
          src={SearchIcon}
          width={searchIconSize}
          height={searchIconSize}
          alt=""
          style={themed.searchIconStyle}
        />

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={themed.placeholderTextColor}
          style={[
            styles.input,
            styles[`input_${size}`],
            { color: themed.inputTextColor },
          ]}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />

        {shouldDisplayClear ? (
          <Pressable
            onPress={handleClearPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Effacer la recherche"
            style={styles.clearButton}
          >
            <Image
              src={CrossIcon}
              width={12}
              height={12}
              alt=""
              style={themed.clearIconStyle}
            />
          </Pressable>
        ) : null}
      </Pressable>
    );
  }
);
SearchBar.displayName = 'SearchBar';

export default SearchBar;
