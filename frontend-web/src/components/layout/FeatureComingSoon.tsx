// src/components/layout/FeatureComingSoon.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'next/navigation';

import { AppHeader } from '@/components/layout/AppHeader';
import { AppFooter } from '@/components/layout/AppFooter';
import { Button } from '@/components/ui/Button';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  featureComingSoonStyles as styles,
  resolveFeatureComingSoonThemeStyle,
} from './feature-coming-soon.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface FeatureComingSoonProps {
  /** Titre principal de la fonctionnalité à venir. */
  title: string;
  /** Description courte expliquant le périmètre prévu. */
  description: string;
  /** Version cible affichée dans le badge (ex. `"V1.1"`). */
  targetVersion?: string;
  /** Identifiant de navigation actif passé à `AppHeader`. */
  activeNavId: string;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Écran d'attente standardisé pour les modules non encore livrés, intégrant
 * `AppHeader`, une carte d'information thématisée et `AppFooter`.
 */
export const FeatureComingSoon: React.FC<FeatureComingSoonProps> = React.memo(
  ({
    title,
    description,
    targetVersion = 'V1.1',
    activeNavId,
  }) => {
    const router = useRouter();
    const { theme } = useAppTheme();
    const { colors, primitives, isDark } = theme;

    const themed = useMemo(
      () => resolveFeatureComingSoonThemeStyle(colors, primitives, isDark),
      [colors, primitives, isDark]
    );

    const handleGoToTrade = useCallback(() => {
      router.push('/trade');
    }, [router]);

    const handleGoToMarkets = useCallback(() => {
      router.push('/');
    }, [router]);

    return (
      <View style={[styles.container, themed.containerThemeStyle]}>
        <AppHeader activeNavId={activeNavId} />

        <View style={styles.content}>
          <View style={[styles.card, themed.cardThemeStyle]}>
            {/* Badge de statut et version cible */}
            <View style={[styles.badge, themed.badgeThemeStyle]}>
              <Text style={[styles.badgeText, themed.badgeTextThemeStyle]}>
                Bientôt disponible • {targetVersion}
              </Text>
            </View>

            <Text style={[styles.title, themed.titleThemeStyle]}>
              {title}
            </Text>

            <Text style={[styles.description, themed.descriptionThemeStyle]}>
              {description}
            </Text>

            <View style={styles.actionsRow}>
              <Button
                label="Aller sur le Trading"
                variant="primary"
                size="md"
                shape="rounded"
                onPress={handleGoToTrade}
              />
              <Button
                label="Retour aux Marchés"
                variant="outline"
                size="md"
                shape="rounded"
                onPress={handleGoToMarkets}
              />
            </View>
          </View>
        </View>

        <AppFooter />
      </View>
    );
  }
);
FeatureComingSoon.displayName = 'FeatureComingSoon';

export default FeatureComingSoon;
