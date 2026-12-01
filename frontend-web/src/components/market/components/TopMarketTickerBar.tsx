// src/components/market/components/TopMarketTickerBar.tsx
'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  ViewStyle,
  LayoutChangeEvent,
  Platform,
  StyleProp,
} from 'react-native';

import { MarketTickerItem } from '@/components/market/components/MarketTickerItem';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  topMarketTickerBarStyles as styles,
  resolveTopMarketTickerBarThemeStyle,
} from './top-market-ticker-bar.styles';
import { useTopMarketTickerData } from './useTopMarketTickerData';

export type {
  MarketSessionZone,
  TickerData,
  CanonicalIndexDefinition,
  FranceClockParts,
} from './top-market-ticker-bar.styles';
export {
  CANONICAL_INDICES,
  getFranceClockParts,
  isIndexOpenInFrance,
} from './top-market-ticker-bar.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface TopMarketTickerBarProps {
  /** Force l'état ouvert/fermé des marchés plutôt que de le calculer automatiquement. */
  isMarketOpen?: boolean;
  /** Libellé personnalisé affiché à côté du voyant de marché. */
  statusLabel?: string;
  /** Fuseau horaire IANA (ex. `"Europe/Paris"`) ou offset fixe (`"UTC+1"`). */
  timezone?: string;
  /** Vitesse de défilement horizontal en pixels par seconde. */
  speed?: number;
  /** Styles additionnels sur le conteneur principal. */
  style?: StyleProp<ViewStyle>;
}

const PULSE_HALF_CYCLE_MS = 950;
const MIN_MARQUEE_DURATION_MS = 1000;

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Bandeau supérieur de cotations défilantes des 10 indices de référence avec
 * indicateur de statut de marché, fuseau horaire et pause au survol sur le web.
 */
export const TopMarketTickerBar: React.FC<TopMarketTickerBarProps> = React.memo(
  ({
    isMarketOpen,
    statusLabel,
    timezone = 'Europe/Paris',
    speed = 40,
    style,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const [groupWidth, setGroupWidth] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const animatedMarquee = useRef(new Animated.Value(0)).current;
    const currentMarqueeOffsetRef = useRef(0);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const { tickers, marketState, timezoneDisplay } = useTopMarketTickerData({
      isMarketOpen,
      statusLabel,
      timezone,
    });

    const themed = useMemo(
      () =>
        resolveTopMarketTickerBarThemeStyle(
          colors,
          primitives,
          marketState.isOpen
        ),
      [colors, primitives, marketState.isOpen]
    );

    const dotScaleStyle = useMemo(
      () => ({
        transform: [
          {
            scale: pulseAnim.interpolate({
              inputRange: [0.25, 1],
              outputRange: [0.88, 1.05],
            }),
          },
        ],
      }),
      [pulseAnim]
    );

    useEffect(() => {
      const listenerId = animatedMarquee.addListener(({ value }) => {
        currentMarqueeOffsetRef.current = value;
      });
      return () => {
        animatedMarquee.removeListener(listenerId);
      };
    }, [animatedMarquee]);

    useEffect(() => {
      const pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.25,
            duration: PULSE_HALF_CYCLE_MS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: PULSE_HALF_CYCLE_MS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      );

      pulseLoop.start();
      return () => pulseLoop.stop();
    }, [pulseAnim]);

    const handleGroupLayout = useCallback(
      (event: LayoutChangeEvent) => {
        const { width } = event.nativeEvent.layout;
        if (width > 0 && Math.abs(width - groupWidth) > 1) {
          setGroupWidth(width);
        }
      },
      [groupWidth]
    );

    useEffect(() => {
      animatedMarquee.stopAnimation();

      if (groupWidth === 0 || isPaused) return;

      const safeSpeed = Math.max(1, speed);
      const rawOffset = currentMarqueeOffsetRef.current % groupWidth;
      const normalizedOffset = rawOffset > 0 ? rawOffset - groupWidth : rawOffset;
      const remainingDistance = Math.abs(-groupWidth - normalizedOffset);
      const duration = Math.max(
        MIN_MARQUEE_DURATION_MS,
        (remainingDistance / safeSpeed) * 1000
      );

      animatedMarquee.setValue(normalizedOffset);
      currentMarqueeOffsetRef.current = normalizedOffset;

      let loopAnim: Animated.CompositeAnimation | null = null;
      const scrollAnimation = Animated.timing(animatedMarquee, {
        toValue: -groupWidth,
        duration,
        easing: Easing.linear,
        useNativeDriver: false,
      });

      scrollAnimation.start(({ finished }) => {
        if (finished && !isPaused) {
          animatedMarquee.setValue(0);
          currentMarqueeOffsetRef.current = 0;
          loopAnim = Animated.loop(
            Animated.timing(animatedMarquee, {
              toValue: -groupWidth,
              duration: (groupWidth / safeSpeed) * 1000,
              easing: Easing.linear,
              useNativeDriver: false,
            })
          );
          loopAnim.start();
        }
      });

      return () => {
        scrollAnimation.stop();
        loopAnim?.stop();
        animatedMarquee.stopAnimation();
      };
    }, [groupWidth, speed, isPaused, animatedMarquee]);

    const handleMouseEnter = useCallback(() => {
      setIsPaused(true);
    }, []);

    const handleMouseLeave = useCallback(() => {
      setIsPaused(false);
    }, []);

    const webHoverProps =
      Platform.OS === 'web'
        ? {
            onMouseEnter: handleMouseEnter,
            onMouseLeave: handleMouseLeave,
          }
        : {};

    return (
      <View
        {...webHoverProps}
        style={[styles.container, themed.containerThemeStyle, style]}
      >
        <View style={[styles.statusSection, themed.statusSectionThemeStyle]}>
          <Animated.View
            style={[
              styles.statusDot,
              {
                backgroundColor: themed.dotColor,
                opacity: pulseAnim,
              },
              dotScaleStyle,
            ]}
          />

          <Text
            style={[styles.statusText, themed.statusTextThemeStyle]}
            numberOfLines={1}
          >
            {marketState.label}
          </Text>

          <View style={[styles.timezoneBadge, themed.timezoneBadgeThemeStyle]}>
            <Text style={[styles.timezoneText, themed.timezoneTextThemeStyle]}>
              {timezoneDisplay}
            </Text>
          </View>

          <View style={[styles.divider, themed.dividerThemeStyle]} />
        </View>

        <View style={styles.marqueeViewport} pointerEvents="none">
          <Animated.View
            style={[
              styles.tickerTrack,
              {
                transform: [{ translateX: animatedMarquee }],
              },
            ]}
          >
            <View
              style={[styles.tickerGroup, themed.tickerGroupSpacingStyle]}
              onLayout={handleGroupLayout}
            >
              {tickers.map((ticker) => (
                <MarketTickerItem
                  key={`quote-a-${ticker.symbol}`}
                  name={ticker.name}
                  price={ticker.price}
                  changePercent={ticker.changePercent}
                  priceDecimals={ticker.priceDecimals}
                />
              ))}
            </View>

            <View style={[styles.tickerGroup, themed.tickerGroupSpacingStyle]}>
              {tickers.map((ticker) => (
                <MarketTickerItem
                  key={`quote-b-${ticker.symbol}`}
                  name={ticker.name}
                  price={ticker.price}
                  changePercent={ticker.changePercent}
                  priceDecimals={ticker.priceDecimals}
                />
              ))}
            </View>
          </Animated.View>
        </View>
      </View>
    );
  }
);
TopMarketTickerBar.displayName = 'TopMarketTickerBar';

export default TopMarketTickerBar;
