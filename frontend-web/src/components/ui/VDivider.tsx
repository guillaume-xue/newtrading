// src/components/ui/VDivider.tsx
'use client';

import React, { useMemo } from 'react';
import { View, Text, StyleProp, ViewStyle } from 'react-native';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  dividerStyles as styles,
  resolveDividerColors,
} from './divider.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface VDividerProps {
  /** Libellé vertical optionnel inséré entre deux segments de séparation. */
  label?: string;
  /** Styles additionnels appliqués au conteneur du séparateur. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Séparateur vertical adaptatif au thème, avec prise en charge optionnelle
 * d'un libellé centré.
 */
export const VDivider: React.FC<VDividerProps> = React.memo(({ label, style }) => {
  const { theme } = useAppTheme();
  const { lineColor, textColor } = useMemo(
    () => resolveDividerColors(theme.colors),
    [theme.colors]
  );

  return (
    <View
      style={[styles.verticalContainer, style]}
      accessibilityRole="separator"
      accessibilityLabel={label}
    >
      <View style={[styles.verticalLine, { backgroundColor: lineColor }]} />

      {label ? (
        <Text
          style={[styles.verticalLabel, { color: textColor }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      ) : null}

      {label ? (
        <View style={[styles.verticalLine, { backgroundColor: lineColor }]} />
      ) : null}
    </View>
  );
});
VDivider.displayName = 'VDivider';

export default VDivider;
