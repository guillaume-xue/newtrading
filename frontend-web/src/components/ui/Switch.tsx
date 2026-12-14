// src/components/ui/Switch.tsx
'use client';

import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Pressable,
  Animated,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import StatsIcon from '@/assets/icons/stats.svg';
import ChatArrowGrowIcon from '@/assets/icons/chat-arrow-grow.svg';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  SwitchSide,
  createSwitchTranslateX,
  resolveSwitchThemeStyle,
  switchStyles as styles,
  toNextImageStyle,
} from './switch.styles';

export type { SwitchSide } from './switch.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface SwitchProps {
  /** Position active du sélecteur (`left` ou `right`). */
  value: SwitchSide;
  /** Callback déclenché lors du changement de segment. */
  onChange: (value: SwitchSide) => void;
  /** Désactive l'interaction sur les deux segments. */
  disabled?: boolean;
  /** Styles additionnels appliqués au conteneur principal. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Sélecteur segmenté à deux positions avec curseur coulissant animé,
 * utilisé notamment pour basculer entre deux modes d'affichage graphique.
 */
export const Switch: React.FC<SwitchProps> = React.memo(
  ({ value, onChange, disabled = false, style }) => {
    const { theme } = useAppTheme();
    const { colors, isDark } = theme;

    // 0 = segment gauche, 1 = segment droit
    const animatedValue = useRef(
      new Animated.Value(value === 'left' ? 0 : 1)
    ).current;

    useEffect(() => {
      Animated.spring(animatedValue, {
        toValue: value === 'left' ? 0 : 1,
        damping: 18,
        stiffness: 180,
        mass: 0.8,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    }, [value, animatedValue]);

    const translateX = useMemo(
      () => createSwitchTranslateX(animatedValue),
      [animatedValue]
    );

    const themed = useMemo(
      () => resolveSwitchThemeStyle(colors, isDark),
      [colors, isDark]
    );

    const iconCssStyle = useMemo(
      () => toNextImageStyle([styles.icon, themed.iconThemeStyle]),
      [themed.iconThemeStyle]
    );

    const handleSelectLeft = useCallback(() => {
      if (!disabled) {
        onChange('left');
      }
    }, [disabled, onChange]);

    const handleSelectRight = useCallback(() => {
      if (!disabled) {
        onChange('right');
      }
    }, [disabled, onChange]);

    return (
      <View
        accessibilityRole="tablist"
        style={[
          styles.track,
          themed.trackThemeStyle,
          disabled && styles.disabled,
          style,
        ]}
      >
        {/* Curseur coulissant animé */}
        <Animated.View
          style={[
            styles.thumb,
            themed.thumbThemeStyle,
            { transform: [{ translateX }] },
          ]}
        />

        {/* Segment Option Gauche */}
        <Pressable
          onPress={handleSelectLeft}
          disabled={disabled}
          accessibilityRole="tab"
          accessibilityLabel="Vue graphique barres"
          accessibilityState={{ selected: value === 'left', disabled }}
          style={styles.segment}
        >
          <Image
            src={StatsIcon}
            width={20}
            height={20}
            alt="Vue graphique barres"
            style={iconCssStyle}
          />
        </Pressable>

        {/* Segment Option Droite */}
        <Pressable
          onPress={handleSelectRight}
          disabled={disabled}
          accessibilityRole="tab"
          accessibilityLabel="Vue graphique linéaire"
          accessibilityState={{ selected: value === 'right', disabled }}
          style={styles.segment}
        >
          <Image
            src={ChatArrowGrowIcon}
            width={20}
            height={20}
            alt="Vue graphique linéaire"
            style={iconCssStyle}
          />
        </Pressable>
      </View>
    );
  }
);
Switch.displayName = 'Switch';

export default Switch;
