// src/components/features/market/components/CreateAlertModal.tsx
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
} from 'react-native';

import { InputField } from '@/components/ui/InputField';
import { Button } from '@/components/ui/Button';
import { SelectTrigger } from '@/components/ui/SelectTrigger';

import { alertApi, CreateAlertPayload } from '@/lib/api/alertApi';
import { useAppTheme } from '@/theme/ThemeContext';
import {
  ALERT_CHANNEL_LABELS,
  AlertNotificationChannel,
  AlertTriggerCondition,
  createAlertModalStyles as styles,
  formatInitialTargetPrice,
  getNextNotificationChannel,
  parseTargetPrice,
  resolveCreateAlertModalThemeStyle,
} from './create-alert-modal.styles';

export type {
  AlertTriggerCondition,
  AlertNotificationChannel,
} from './create-alert-modal.styles';

/* ============================================================================
 * Types publics
 * ========================================================================== */

export interface CreateAlertModalProps {
  /** Contrôle l'ouverture de la modale de création d'alerte. */
  isOpen: boolean;
  /** Ferme la modale. */
  onClose: () => void;
  /** Symbole de l'actif concerné par l'alerte (ex. `"AAPL"`). */
  assetCode: string;
  /** Prix courant optionnel utilisé pour pré-remplir le prix cible. */
  currentPrice?: number;
  /** Callback déclenché après l'enregistrement réussi d'une alerte. */
  onAlertCreated?: () => void;
}

/* ============================================================================
 * Composant principal
 * ========================================================================== */

/**
 * Modale de configuration d'une alerte de prix (condition `≥` ou `≤`, prix
 * cible et canal de notification) pour un actif donné.
 */
export const CreateAlertModal: React.FC<CreateAlertModalProps> = React.memo(
  ({
    isOpen,
    onClose,
    assetCode,
    currentPrice,
    onAlertCreated,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const [targetPrice, setTargetPrice] = useState<string>(() =>
      formatInitialTargetPrice(currentPrice)
    );
    const [triggerCondition, setTriggerCondition] =
      useState<AlertTriggerCondition>('ABOVE');
    const [notificationChannel, setNotificationChannel] =
      useState<AlertNotificationChannel>('EMAIL');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
      if (isOpen && currentPrice !== undefined) {
        setTargetPrice(formatInitialTargetPrice(currentPrice));
        setErrorMessage(null);
      }
    }, [isOpen, currentPrice]);

    const themed = useMemo(
      () => resolveCreateAlertModalThemeStyle(colors, primitives),
      [colors, primitives]
    );

    const handlePriceChange = useCallback((value: string) => {
      setTargetPrice(value);
      setErrorMessage(null);
    }, []);

    const handleSelectAbove = useCallback(() => {
      setTriggerCondition('ABOVE');
    }, []);

    const handleSelectBelow = useCallback(() => {
      setTriggerCondition('BELOW');
    }, []);

    const handleCycleChannel = useCallback(() => {
      setNotificationChannel((prev) => getNextNotificationChannel(prev));
    }, []);

    const handleSubmit = useCallback(async () => {
      if (loading) return;
      setErrorMessage(null);

      const parsedPrice = parseTargetPrice(targetPrice);
      if (parsedPrice === null) {
        setErrorMessage('Le prix cible doit être supérieur à zéro.');
        return;
      }

      setLoading(true);
      try {
        const payload: CreateAlertPayload = {
          assetCode,
          targetPrice: parsedPrice,
          triggerCondition,
          notificationChannel,
        };

        await alertApi.createAlert(payload);
        onAlertCreated?.();
        onClose();
      } catch {
        setErrorMessage(
          'Impossible d’enregistrer l’alerte. Réessayez plus tard.'
        );
      } finally {
        setLoading(false);
      }
    }, [
      loading,
      targetPrice,
      assetCode,
      triggerCondition,
      notificationChannel,
      onAlertCreated,
      onClose,
    ]);

    return (
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <Pressable
            style={styles.backdrop}
            onPress={onClose}
            accessibilityLabel="Fermer la modale d'alerte"
          />

          <View
            style={[
              styles.modalContainer,
              themed.modalContainerThemeStyle,
            ]}
          >
            {/* En-tête */}
            <Text style={[styles.title, themed.titleThemeStyle]}>
              Nouvelle alerte — {assetCode}
            </Text>

            {errorMessage ? (
              <View
                accessibilityRole="alert"
                style={[styles.errorBanner, themed.errorBannerThemeStyle]}
              >
                <Text style={[styles.errorText, themed.errorTextThemeStyle]}>
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {/* Sélection Condition */}
            <Text style={[styles.sectionLabel, themed.sectionLabelThemeStyle]}>
              Condition de déclenchement
            </Text>
            <View
              style={[
                styles.conditionRow,
                themed.conditionRowThemeStyle,
              ]}
            >
              <View style={styles.conditionButton}>
                <Button
                  label="Prix ≥ Seuil"
                  variant={triggerCondition === 'ABOVE' ? 'buy' : 'outline'}
                  size="md"
                  onPress={handleSelectAbove}
                />
              </View>
              <View style={styles.conditionButton}>
                <Button
                  label="Prix ≤ Seuil"
                  variant={triggerCondition === 'BELOW' ? 'sell' : 'outline'}
                  size="md"
                  onPress={handleSelectBelow}
                />
              </View>
            </View>

            {/* Saisie Prix cible */}
            <InputField
              label="Prix cible"
              value={targetPrice}
              onChangeText={handlePriceChange}
              keyboardType="decimal-pad"
              placeholder="0.00"
              suffix="USD"
            />

            {/* Sélection Canal via SelectTrigger */}
            <Text style={[styles.sectionLabel, themed.sectionLabelThemeStyle]}>
              Canal de notification
            </Text>
            <SelectTrigger
              label={ALERT_CHANNEL_LABELS[notificationChannel]}
              variant="boxed"
              direction="down"
              onPress={handleCycleChannel}
              style={[
                styles.selectTrigger,
                themed.selectTriggerThemeStyle,
              ]}
            />

            {/* Actions */}
            <View
              style={[
                styles.actionsRow,
                themed.actionsRowThemeStyle,
              ]}
            >
              <View style={styles.actionButton}>
                <Button
                  label="Annuler"
                  variant="secondary"
                  size="md"
                  disabled={loading}
                  onPress={onClose}
                />
              </View>
              <View style={styles.actionButton}>
                <Button
                  label="Confirmer"
                  variant="primary"
                  size="md"
                  loading={loading}
                  onPress={handleSubmit}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    );
  }
);
CreateAlertModal.displayName = 'CreateAlertModal';

export default CreateAlertModal;
