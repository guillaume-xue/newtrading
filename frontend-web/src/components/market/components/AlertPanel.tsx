// src/components/market/components/AlertPanel.tsx
'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { alertApi, AlertResponse } from '@/lib/api/alertApi';
import { useAppTheme } from '@/theme/ThemeContext';
import { PrimitivesTokens, ThemeColors } from '@/theme';
import {
  alertPanelStyles as styles,
  filterAlertsForAsset,
  resolveAlertPanelThemeStyle,
  resolveAlertRowStyle,
} from './alert-panel.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface AlertPanelProps {
  /** Symbole de l'actif dont les alertes sont affichées (ex. `"AAPL"`). */
  assetCode: string;
  /** Jeton incrémental déclenchant un rechargement des alertes. */
  refreshToken?: number;
  /** Callback ouvrant la modale de création d'alerte. */
  onAddPress: () => void;
}

/* ============================================================================
 * Sous-composant interne
 * ========================================================================== */

interface AlertItemRowProps {
  alert: AlertResponse;
  colors: ThemeColors;
  primitives: PrimitivesTokens;
}

/** Carte individuelle d'une alerte configurée pour l'actif sélectionné. */
const AlertItemRow: React.FC<AlertItemRowProps> = React.memo(
  ({ alert, colors, primitives }) => {
    const rowMeta = useMemo(
      () => resolveAlertRowStyle(alert, colors, primitives),
      [alert, colors, primitives]
    );

    return (
      <View style={[styles.alertRow, rowMeta.rowThemeStyle]}>
        <View>
          <Text style={[styles.assetCode, rowMeta.assetCodeThemeStyle]}>
            {alert.assetCode}
          </Text>
          <Text style={[styles.condition, rowMeta.conditionThemeStyle]}>
            {rowMeta.conditionLabel}
          </Text>
        </View>
        <Text style={[styles.targetPrice, rowMeta.targetPriceThemeStyle]}>
          {rowMeta.formattedPrice}
        </Text>
      </View>
    );
  }
);
AlertItemRow.displayName = 'AlertItemRow';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Panneau latéral listant les alertes de prix configurées pour l'actif courant
 * avec accès rapide à la création d'une nouvelle alerte.
 */
export const AlertPanel: React.FC<AlertPanelProps> = React.memo(
  ({ assetCode, onAddPress, refreshToken }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const [alerts, setAlerts] = useState<AlertResponse[]>([]);
    const [loading, setLoading] = useState(true);

    const loadAlerts = useCallback(async () => {
      setLoading(true);
      try {
        const fetched = await alertApi.getAlerts();
        setAlerts(Array.isArray(fetched) ? fetched : []);
      } catch {
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      void loadAlerts();
    }, [loadAlerts, refreshToken]);

    const assetAlerts = useMemo(
      () => filterAlertsForAsset(alerts, assetCode),
      [alerts, assetCode]
    );

    const themed = useMemo(
      () => resolveAlertPanelThemeStyle(colors, primitives),
      [colors, primitives]
    );

    return (
      <View style={[styles.container, themed.containerThemeStyle]}>
        <View style={[styles.header, themed.headerThemeStyle]}>
          <Text style={[styles.title, themed.titleThemeStyle]}>
            ALERTES
          </Text>
          <Pressable
            style={styles.addButton}
            onPress={onAddPress}
            accessibilityRole="button"
            accessibilityLabel="Ajouter une alerte de prix"
            hitSlop={8}
          >
            <Text style={[styles.addButtonText, themed.addButtonTextThemeStyle]}>
              + Ajouter
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator
            color={themed.feedbackColor}
            style={styles.feedback}
          />
        ) : assetAlerts.length === 0 ? (
          <Text style={[styles.emptyText, themed.emptyTextThemeStyle]}>
            Aucune alerte configurée pour le moment.
          </Text>
        ) : (
          <View style={styles.list}>
            {assetAlerts.map((alert) => (
              <AlertItemRow
                key={alert.id}
                alert={alert}
                colors={colors}
                primitives={primitives}
              />
            ))}
          </View>
        )}
      </View>
    );
  }
);
AlertPanel.displayName = 'AlertPanel';

export default AlertPanel;
