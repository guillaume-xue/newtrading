// src/components/SelectTrigger/SelectTrigger.tsx
'use client';

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import {
  Pressable,
  Text,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import AngleRight from '@/assets/icons/angle-small-right.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  SelectDirection,
  SelectVariant,
  resolveOptionContainerStyle,
  resolveOptionTextStyle,
  resolveSelectTriggerThemeStyle,
  resolveTriggerSurfaceStyle,
  selectTriggerBackdropStyle,
  selectTriggerStyles as styles,
  toNextImageStyle,
} from './select-trigger.styles';

export type {
  SelectVariant,
  SelectDirection,
} from './select-trigger.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface SelectOption {
  /** Libellé lisible affiché dans le menu et dans le déclencheur. */
  label: string;
  /** Valeur associée à l'option. */
  value: string;
}

export interface SelectTriggerProps {
  /** Libellé par défaut affiché lorsqu'aucune option n'est sélectionnée. */
  label: string;
  /** Icône optionnelle affichée avant le libellé. */
  icon?: React.ReactNode;
  /** Liste d'options ouvrant une liste déroulante au clic. */
  options?: SelectOption[];
  /** Valeur sélectionnée en mode contrôlé. */
  value?: string;
  /** Callback déclenché lors de la sélection d'une option. */
  onValueChange?: (value: string) => void;
  /** Orientation de la flèche indicateur (`right` ou `down`). */
  direction?: SelectDirection;
  /** Callback additionnel déclenché lors d'un clic sur le déclencheur. */
  onPress?: () => void;
  /** Variante visuelle (`boxed`, `ghost` ou `compact`). */
  variant?: SelectVariant;
  /** Désactive l'interaction avec le déclencheur et le menu. */
  disabled?: boolean;
  /** Styles additionnels appliqués au bouton déclencheur. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Déclencheur de sélection modulable (`boxed`, `compact`, `ghost`) avec prise
 * en charge optionnelle d'une liste déroulante et synchronisation contrôlée.
 */
export const SelectTrigger: React.FC<SelectTriggerProps> = React.memo(
  ({
    label,
    icon,
    options = [],
    value,
    onValueChange,
    direction = 'right',
    onPress,
    variant = 'boxed',
    disabled = false,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const [isOpen, setIsOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<string>(value ?? '');

    // Synchronise l'état interne lorsqu'une valeur contrôlée est fournie
    useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value);
      }
    }, [value]);

    // Ferme le menu déroulant sur touche Échap côté web
    useEffect(() => {
      if (!isOpen || typeof window === 'undefined') return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setIsOpen(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const selectedValue = value !== undefined ? value : internalValue;
    const selectedOption = useMemo(
      () => options.find((option) => option.value === selectedValue),
      [options, selectedValue]
    );
    const displayedLabel = selectedOption?.label ?? label;
    const hasOptions = options.length > 0;

    const handleCloseBackdrop = useCallback(() => {
      setIsOpen(false);
    }, []);

    const handlePress = useCallback(() => {
      if (disabled) return;

      if (hasOptions) {
        setIsOpen((open) => !open);
      }
      onPress?.();
    }, [disabled, hasOptions, onPress]);

    const handleOptionPress = useCallback(
      (option: SelectOption) => {
        if (value === undefined) {
          setInternalValue(option.value);
        }
        onValueChange?.(option.value);
        setIsOpen(false);
      },
      [value, onValueChange]
    );

    const themed = useMemo(
      () =>
        resolveSelectTriggerThemeStyle(
          variant,
          direction,
          isDark,
          colors,
          primitives
        ),
      [variant, direction, isDark, colors, primitives]
    );

    const chevronCssStyle = useMemo(
      () => toNextImageStyle(themed.chevronStyle),
      [themed.chevronStyle]
    );

    const getTriggerStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
        styles.base,
        variant === 'boxed' && styles.boxed,
        variant === 'compact' && styles.compact,
        variant === 'ghost' && styles.ghost,
        resolveTriggerSurfaceStyle(
          variant,
          isOpen,
          pressed,
          colors,
          primitives
        ),
        disabled && styles.disabled,
        style,
      ],
      [variant, isOpen, colors, primitives, disabled, style]
    );

    return (
      <>
        {isOpen ? (
          <Pressable
            style={selectTriggerBackdropStyle}
            onPress={handleCloseBackdrop}
            accessibilityLabel="Fermer la liste d'options"
          />
        ) : null}

        <View style={[styles.wrapper, isOpen && styles.wrapperOpen]}>
          <Pressable
            onPress={handlePress}
            disabled={disabled}
            accessibilityRole={hasOptions ? 'combobox' : 'button'}
            accessibilityLabel={displayedLabel}
            accessibilityState={{
              disabled,
              expanded: hasOptions ? isOpen : undefined,
            }}
            style={getTriggerStyle}
          >
            {icon}

            <Text
              style={[
                styles.label,
                variant === 'compact' && styles.labelCompact,
                themed.labelThemeStyle,
              ]}
              numberOfLines={1}
            >
              {displayedLabel}
            </Text>

            <Image
              src={AngleRight}
              width={16}
              height={16}
              alt=""
              style={chevronCssStyle}
            />
          </Pressable>

          {hasOptions && isOpen ? (
            <View
              accessibilityRole="menu"
              style={[styles.options, themed.dropdownMenuStyle]}
            >
              {options.map((option) => {
                const isSelected = option.value === selectedValue;

                return (
                  <Pressable
                    key={option.value}
                    onPress={() => handleOptionPress(option)}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      styles.option,
                      resolveOptionContainerStyle(
                        isSelected,
                        pressed,
                        colors,
                        primitives
                      ),
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLabel,
                        resolveOptionTextStyle(
                          isSelected,
                          colors,
                          primitives
                        ),
                      ]}
                      numberOfLines={1}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      </>
    );
  }
);
SelectTrigger.displayName = 'SelectTrigger';

export default SelectTrigger;
