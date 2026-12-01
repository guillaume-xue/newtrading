// components/features/market/components/MarketTickerInfo.tsx
'use client';

import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import Bank from '@/assets/icons/bank.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ResolvedMarketTickerInfoTheme,
  TickerInfoEmphasis,
  TickerInfoSize,
  marketTickerInfoStyles as styles,
  resolveMarketTickerInfoTheme,
} from './market-ticker-info.styles';

export type {
  TickerInfoEmphasis,
  TickerInfoSize,
} from './market-ticker-info.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface MarketTickerInfoProps {
  /** Titre principal (ex. pays, catégorie ou symbole). */
  title: string;
  /** Sous-titre secondaire optionnel (ex. nom de l'indice ou de l'actif). */
  subtitle?: string;
  /** Taille d'affichage (`"md"` avec cadre icône ou `"sm"` compact). */
  size?: TickerInfoSize;
  /** Indique quel champ (`"title"` ou `"subtitle"`) reçoit l'emphase visuelle. */
  emphasis?: TickerInfoEmphasis;
  /** Icône personnalisée remplaçant l'icône banque par défaut. */
  icon?: React.ReactNode;
  /** Styles additionnels appliqués au conteneur principal. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels appliqués au cadre d'icône (mode `"md"`). */
  iconBoxStyle?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface CompactTickerInfoProps {
  title: string;
  icon?: React.ReactNode;
  themed: ResolvedMarketTickerInfoTheme;
  style?: StyleProp<ViewStyle>;
}

/** Variante compacte (`size="sm"`) affichant l'icône et le titre sur une ligne. */
const CompactTickerInfo: React.FC<CompactTickerInfoProps> = React.memo(
  ({ title, icon, themed, style }) => (
    <View
      style={[
        styles.containerSm,
        themed.containerSmThemeStyle,
        style,
      ]}
    >
      <View style={styles.iconWrapperSm}>
        {icon ?? (
          <Image
            src={Bank}
            width={16}
            height={16}
            alt=""
            style={themed.iconCssStyle}
          />
        )}
      </View>
      <Text
        style={[styles.titleTextSm, themed.titleTextSmThemeStyle]}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  )
);
CompactTickerInfo.displayName = 'CompactTickerInfo';

interface StandardTickerInfoProps {
  title: string;
  subtitle?: string;
  emphasis: TickerInfoEmphasis;
  icon?: React.ReactNode;
  themed: ResolvedMarketTickerInfoTheme;
  style?: StyleProp<ViewStyle>;
  iconBoxStyle?: StyleProp<ViewStyle>;
}

/** Variante standard (`size="md"`) avec cadre icône et deux niveaux de texte. */
const StandardTickerInfo: React.FC<StandardTickerInfoProps> = React.memo(
  ({
    title,
    subtitle,
    emphasis,
    icon,
    themed,
    style,
    iconBoxStyle,
  }) => {
    const isTitlePrimary = emphasis === 'title';

    return (
      <View style={[styles.container, style]}>
        <View
          style={[
            styles.iconBox,
            themed.iconBoxThemeStyle,
            iconBoxStyle,
          ]}
        >
          {icon ?? (
            <Image
              src={Bank}
              width={themed.defaultLargeIconSize}
              height={themed.defaultLargeIconSize}
              alt=""
              style={themed.iconCssStyle}
            />
          )}
        </View>

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.titleText,
              isTitlePrimary ? styles.fontEmphasis : styles.fontMuted,
              themed.titleTextThemeStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                styles.subtitleText,
                !isTitlePrimary ? styles.fontEmphasis : styles.fontMuted,
                themed.subtitleTextThemeStyle,
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }
);
StandardTickerInfo.displayName = 'StandardTickerInfo';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Bloc d'identification d'un actif ou indice associant une icône thématisée à
 * un titre et un sous-titre hiérarchisés (`title` ou `subtitle`).
 */
export const MarketTickerInfo: React.FC<MarketTickerInfoProps> = React.memo(
  ({
    title,
    subtitle,
    size = 'md',
    emphasis = 'subtitle',
    icon,
    style,
    iconBoxStyle,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const themed = useMemo(
      () =>
        resolveMarketTickerInfoTheme({
          colors,
          primitives,
          isDark,
          size,
          emphasis,
        }),
      [colors, primitives, isDark, size, emphasis]
    );

    if (size === 'sm') {
      return (
        <CompactTickerInfo
          title={title}
          icon={icon}
          themed={themed}
          style={style}
        />
      );
    }

    return (
      <StandardTickerInfo
        title={title}
        subtitle={subtitle}
        emphasis={emphasis}
        icon={icon}
        themed={themed}
        style={style}
        iconBoxStyle={iconBoxStyle}
      />
    );
  }
);
MarketTickerInfo.displayName = 'MarketTickerInfo';

export default MarketTickerInfo;
