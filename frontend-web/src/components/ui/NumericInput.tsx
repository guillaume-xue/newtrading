// src/components/ui/NumericInput.tsx
'use client';

import React, { useCallback } from 'react';
import { InputField, InputFieldProps } from './InputField';
import {
  numericInputStyles as styles,
  sanitizeNumericInput,
} from './numeric-input.styles';

export { sanitizeNumericInput } from './numeric-input.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface NumericInputProps
  extends Omit<InputFieldProps, 'keyboardType' | 'onChangeText'> {
  /** Callback déclenché avec la valeur numérique nettoyée. */
  onChangeText?: (value: string) => void;
  /** Nombre maximal de décimales autorisées après le point décimal. */
  decimalScale?: number;
  /** Autorise ou non le signe négatif (`-`) en début de saisie. */
  allowNegative?: boolean;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Champ de saisie numérique financier basé sur `InputField`, avec alignement
 * tabulaire (`tabular-nums`), clavier décimal et filtrage des caractères.
 */
export const NumericInput: React.FC<NumericInputProps> = React.memo(
  ({
    decimalScale = 2,
    allowNegative = false,
    onChangeText,
    style,
    ...props
  }) => {
    const handleChangeText = useCallback(
      (value: string) => {
        onChangeText?.(
          sanitizeNumericInput(value, decimalScale, allowNegative)
        );
      },
      [decimalScale, allowNegative, onChangeText]
    );

    return (
      <InputField
        {...props}
        style={[styles.tabularInput, style]}
        keyboardType="decimal-pad"
        onChangeText={handleChangeText}
      />
    );
  }
);
NumericInput.displayName = 'NumericInput';

export default NumericInput;
