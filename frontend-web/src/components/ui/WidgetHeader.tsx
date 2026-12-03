// components/ui/WidgetHeader.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  resolveWidgetHeaderThemeStyle,
  widgetHeaderStyles as styles,
} from './widget-header.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface WidgetHeaderProps {
  /** Titre du widget (ex. `"ORDER ENTRY"`). */
  title: string;
  /** Action déclenchée au clic sur le bouton de menu (`...`). */
  onMenuPress?: () => void;
  /** Action personnalisée à droite remplaçant le bouton menu par défaut. */
  rightAction?: React.ReactNode;
  /** Styles additionnels appliqués au conteneur d'en-tête. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels appliqués au titre du widget. */
  titleStyle?: StyleProp<TextStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Barre d'en-tête standardisée pour les widgets (ordre, graphique, watchlist,
 * heatmap...) avec titre en majuscules et menu contextuel optionnel.
 */
export const WidgetHeader: React.FC<WidgetHeaderProps> = React.memo(
  ({ title, onMenuPress, rightAction, style, titleStyle }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const themed = useMemo(
      () => resolveWidgetHeaderThemeStyle(colors, primitives),
      [colors, primitives]
    );

    const getMenuButtonStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [
        styles.menuButton,
        themed.menuButtonThemeStyle,
        pressed && onMenuPress ? styles.pressed : undefined,
      ],
      [themed.menuButtonThemeStyle, onMenuPress]
    );

    return (
      <View
        style={[
          styles.container,
          themed.containerThemeStyle,
          style,
        ]}
      >
        <Text
          style={[
            styles.title,
            themed.titleThemeStyle,
            titleStyle,
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>

        {rightAction ? (
          rightAction
        ) : (
          <Pressable
            onPress={onMenuPress}
            disabled={!onMenuPress}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Options du widget"
            accessibilityState={{ disabled: !onMenuPress }}
            style={getMenuButtonStyle}
          >
            {/* Trois points horizontaux alignés */}
            <View style={styles.dotsRow}>
              <View style={[styles.dot, themed.dotThemeStyle]} />
              <View style={[styles.dot, themed.dotThemeStyle]} />
              <View style={[styles.dot, themed.dotThemeStyle]} />
            </View>
          </Pressable>
        )}
      </View>
    );
  }
);
WidgetHeader.displayName = 'WidgetHeader';

export default WidgetHeader;
