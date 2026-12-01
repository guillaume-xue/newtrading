// src/components/ui/HDivider.tsx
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

export interface HDividerProps {
  /** Libellé horizontal optionnel centré entre deux lignes (ex. "ou"). */
  label?: string;
  /** Styles additionnels appliqués au conteneur du séparateur. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Séparateur horizontal pleine largeur adaptatif au thème, avec prise en charge
 * d'un libellé centré.
 */
export const HDivider: React.FC<HDividerProps> = React.memo(({ label, style }) => {
  const { theme } = useAppTheme();
  const { lineColor, textColor } = useMemo(
    () => resolveDividerColors(theme.colors),
    [theme.colors]
  );

  return (
    <View
      style={[styles.horizontalContainer, style]}
      accessibilityRole="separator"
      accessibilityLabel={label}
    >
      <View style={[styles.horizontalLine, { backgroundColor: lineColor }]} />

      {label ? (
        <Text
          style={[styles.horizontalLabel, { color: textColor }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      ) : null}

      <View style={[styles.horizontalLine, { backgroundColor: lineColor }]} />
    </View>
  );
});
HDivider.displayName = 'HDivider';

export default HDivider;
