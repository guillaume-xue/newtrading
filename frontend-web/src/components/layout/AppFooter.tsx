// components/layout/AppFooter.tsx
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Image from 'next/image';

import LogoSvg from '@/assets/icons/Logo.svg';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  FOOTER_COLUMNS,
  appFooterStyles as styles,
  resolveAppFooterThemeStyle,
  toNextImageStyle,
} from './app-footer.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AppFooterProps {
  /** Version applicative affichée dans la colonne marque. */
  version?: string;
  /** Styles additionnels appliqués au conteneur principal du footer. */
  style?: StyleProp<ViewStyle>;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Pied de page global de NewTrading : identité de marque, 4 colonnes
 * thématiques de liens, avertissement pédagogique sur le paper trading
 * et barre de métadonnées (langue, fuseau horaire, thème).
 */
export const AppFooter: React.FC<AppFooterProps> = React.memo(
  ({ version = 'v1.0.0-beta', style }) => {
    const [mounted, setMounted] = useState(false);
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    // Évite les écarts d'hydratation sur les libellés dépendant du thème client
    useEffect(() => {
      setMounted(true);
    }, []);

    const themed = useMemo(
      () => resolveAppFooterThemeStyle(colors, primitives, isDark),
      [colors, primitives, isDark]
    );

    const logoCssStyle = useMemo(
      () => toNextImageStyle(themed.logoImageStyle),
      [themed.logoImageStyle]
    );

    const activeThemeLabel = mounted
      ? isDark
        ? 'Sombre'
        : 'Clair'
      : 'Sombre';

    return (
      <View
        style={[
          styles.footer,
          themed.footerThemeStyle,
          style,
        ]}
      >
        <View style={[styles.innerContainer, themed.innerContainerThemeStyle]}>
          {/* 1. Étage Supérieur : Marque + 4 Colonnes de liens */}
          <View style={styles.topSection}>
            {/* Colonne Marque */}
            <View style={styles.brandColumn}>
              <View style={styles.logoRow}>
                <Image
                  src={LogoSvg}
                  width={30}
                  height={30}
                  alt="NewTrading"
                  style={logoCssStyle}
                />
                <Text
                  style={[
                    styles.brandTitle,
                    themed.brandTitleThemeStyle,
                  ]}
                >
                  NewTrading
                </Text>
              </View>

              <Text
                style={[
                  styles.brandDescription,
                  themed.brandDescriptionThemeStyle,
                ]}
              >
                Plateforme d’analyse graphique avancée et de simulation
                boursière en temps réel.
              </Text>

              <Text
                style={[
                  styles.statusLine,
                  themed.statusLineThemeStyle,
                ]}
              >
                Statut des serveurs :{' '}
                <Text style={themed.statusHighlightStyle}>
                  Tous les systèmes opérationnels
                </Text>
              </Text>

              <Text
                style={[
                  styles.versionText,
                  themed.versionTextThemeStyle,
                ]}
              >
                Version : {version}
              </Text>
            </View>

            {/* Grille des 4 colonnes */}
            <View style={styles.columnsContainer}>
              {FOOTER_COLUMNS.map((col) => (
                <View key={col.category} style={styles.linkColumn}>
                  <Text
                    style={[
                      styles.columnTitle,
                      themed.columnTitleThemeStyle,
                    ]}
                  >
                    {col.title}
                  </Text>
                  <Text
                    style={[
                      styles.categorySubtitle,
                      themed.categorySubtitleThemeStyle,
                    ]}
                  >
                    {col.category}
                  </Text>
                  <View style={styles.linksList}>
                    {col.links.map((link) => (
                      <Pressable
                        key={link.label}
                        onPress={link.onPress}
                        accessibilityRole="link"
                        style={styles.linkPressable}
                      >
                        <Text
                          style={[
                            styles.linkText,
                            themed.linkTextThemeStyle,
                          ]}
                        >
                          {link.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* 2. Étage Médian : Avertissement sur les risques */}
          <View
            style={[
              styles.disclaimerSection,
              themed.dividerSectionThemeStyle,
            ]}
          >
            <Text
              style={[
                styles.disclaimerText,
                themed.disclaimerTextThemeStyle,
              ]}
            >
              Avertissement sur les risques : Les informations et outils fournis
              sur NewTrading sont exclusivement destinés à des fins pédagogiques
              et de simulation (Paper Trading). Les transactions virtuelles
              n’impliquent aucun capital réel et ne constituent en aucun cas des
              conseils en investissement financier. Les performances passées
              simulées ne préjugent pas des résultats futurs sur les marchés
              réels.
            </Text>
          </View>

          {/* 3. Étage Inférieur : Copyright & Métadonnées */}
          <View
            style={[
              styles.bottomSection,
              themed.dividerSectionThemeStyle,
            ]}
          >
            <Text
              style={[
                styles.copyrightText,
                themed.copyrightTextThemeStyle,
              ]}
            >
              © 2026 NewTrading Inc. Tous droits réservés.
            </Text>

            <View style={styles.metaRow}>
              <Text
                style={[
                  styles.metaText,
                  themed.metaTextThemeStyle,
                ]}
              >
                Langue :{' '}
                <Text style={themed.metaValueStyle}>
                  Français (FR)
                </Text>
              </Text>
              <Text
                style={[
                  styles.metaSeparator,
                  themed.metaSeparatorThemeStyle,
                ]}
              >
                |
              </Text>
              <Text
                style={[
                  styles.metaText,
                  themed.metaTextThemeStyle,
                ]}
              >
                Fuseau :{' '}
                <Text style={themed.metaValueStyle}>
                  UTC+1 (Paris)
                </Text>
              </Text>
              <Text
                style={[
                  styles.metaSeparator,
                  themed.metaSeparatorThemeStyle,
                ]}
              >
                |
              </Text>
              <Text
                style={[
                  styles.metaText,
                  themed.metaTextThemeStyle,
                ]}
              >
                Thème :{' '}
                <Text style={themed.metaValueStyle}>
                  {activeThemeLabel}
                </Text>
              </Text>
              <Text
                style={[
                  styles.metaSeparator,
                  themed.metaSeparatorThemeStyle,
                ]}
              >
                |
              </Text>
              <Text
                style={[
                  styles.metaText,
                  themed.metaTextThemeStyle,
                ]}
              >
                Graphiques par{' '}
                <Text style={themed.metaValueStyle}>
                  TradingView
                </Text>
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }
);
AppFooter.displayName = 'AppFooter';

export default AppFooter;
