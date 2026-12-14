// src/components/ui/Checkbox.tsx
'use client';

import React, { useCallback, useMemo } from 'react';
import {
  Pressable,
  View,
  Text,
  ViewStyle,
  StyleProp,
} from 'react-native';
import Image from 'next/image';

import Cross from '@/assets/icons/cross.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  checkboxStyles as styles,
  resolveCheckboxThemeStyle,
} from './checkbox.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface CheckboxProps {
  /** État coché/décoché de la case. */
  checked: boolean;
  /** Callback déclenché lors du changement d'état. */
  onChange: (checked: boolean) => void;
  /** Libellé optionnel affiché à droite de la case. */
  label?: string;
  /** Désactive l'interaction et réduit l'opacité. */
  disabled?: boolean;
  /** Label d'accessibilité explicite (fallback sur `label`). */
  accessibilityLabel?: string;
  /** Styles additionnels appliqués au conteneur principal. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

export const Checkbox: React.FC<CheckboxProps> = React.memo(
  ({
    checked,
    onChange,
    label,
    disabled = false,
    accessibilityLabel,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const handlePress = useCallback(() => {
      if (!disabled) {
        onChange(!checked);
      }
    }, [checked, disabled, onChange]);

    const themed = useMemo(
      () => resolveCheckboxThemeStyle(checked, colors, primitives),
      [checked, colors, primitives]
    );

    const getContainerStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
        styles.container,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ],
      [disabled, style]
    );

    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ checked, disabled }}
        style={getContainerStyle}
      >
        <View style={[styles.box, themed.boxStyle]}>
          <Image
            src={Cross}
            width={14}
            height={14}
            alt=""
            style={themed.iconStyle}
          />
        </View>

        {label ? (
          <Text
            style={[styles.label, themed.labelStyle]}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : null}
      </Pressable>
    );
  }
);
Checkbox.displayName = 'Checkbox';

export default Checkbox;
