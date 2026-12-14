// src/components/ui/numeric-input.styles.ts
import { StyleSheet, TextStyle } from 'react-native';

/* ============================================================================
 * Helpers purs de nettoyage et styles pour NumericInput
 * ========================================================================== */

/**
 * Nettoie et borne une saisie numérique (virgules converties en points,
 * signe négatif optionnel en tête, chiffres uniquement et limitation
 * du nombre de décimales).
 */
export function sanitizeNumericInput(
  value: string,
  decimalScale = 2,
  allowNegative = false
): string {
  const normalizedValue = value.replace(/,/g, '.');
  const sign = allowNegative && normalizedValue.startsWith('-') ? '-' : '';
  const unsignedValue = normalizedValue.replace(/-/g, '');
  const [rawIntegerPart = '', ...fractionParts] = unsignedValue.split('.');

  const integerPart = rawIntegerPart.replace(/[^0-9]/g, '');
  const maxDecimals = Math.max(0, Math.floor(decimalScale));

  if (maxDecimals === 0) {
    return `${sign}${integerPart}`;
  }

  const hasDecimalSeparator = fractionParts.length > 0;
  const fractionPart = fractionParts
    .join('')
    .replace(/[^0-9]/g, '')
    .slice(0, maxDecimals);

  return `${sign}${integerPart}${hasDecimalSeparator ? `.${fractionPart}` : ''}`;
}

/* ============================================================================
 * Feuille de styles
 * ========================================================================== */

export const numericInputStyles = StyleSheet.create({
  tabularInput: {
    fontVariant: ['tabular-nums'],
  } as TextStyle,
});
