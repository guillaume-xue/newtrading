// src/components/ui/divider.styles.ts
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de style pour les séparateurs (VDivider / HDivider)
 * ========================================================================== */

export interface ResolvedDividerColors {
  lineColor: string;
  textColor: string;
}

/**
 * Résout les couleurs de ligne et de libellé à partir des tokens du thème actif.
 */
export function resolveDividerColors(colors: ThemeColors): ResolvedDividerColors {
  return {
    lineColor: colors['colors_divider_text'],
    textColor: colors['colors_text_secondary'],
  };
}

/* ============================================================================
 * Feuille de styles partagée
 * ========================================================================== */

export const dividerStyles = StyleSheet.create({
  /* --- Séparateur vertical --- */
  verticalContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    flexShrink: 0,
  } as ViewStyle,
  verticalLine: {
    width: 1.5,
    minHeight: 20,
    flex: 1,
    flexShrink: 0,
  } as ViewStyle,
  verticalLabel: {
    paddingVertical: 8,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    textAlign: 'center',
  } as TextStyle,

  /* --- Séparateur horizontal --- */
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 16,
  } as ViewStyle,
  horizontalLine: {
    flex: 1,
    height: 1,
  } as ViewStyle,
  horizontalLabel: {
    paddingHorizontal: 12,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  } as TextStyle,
});
