package com.newtrading.alerts.dto;

import com.newtrading.alerts.model.Alert;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Objet de transfert de données (DTO) représentant une alerte de prix exposée par l'API.
 * <p>
 * Masque les relations de persistance internes (telle que l'entité {@code User}) afin de ne
 * retourner que les attributs fonctionnels nécessaires aux clients.
 * </p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertDto {

    /** Identifiant unique de l'alerte. */
    private UUID id;

    /** Symbole boursier ou de marché de l'actif surveillé (ex. {@code AAPL}, {@code NVDA}). */
    private String assetCode;

    /** Seuil de prix cible déclenchant l'alerte, exprimé avec une précision décimale exacte. */
    private BigDecimal targetPrice;

    /** Condition de franchissement attendue ({@code ABOVE} ou {@code BELOW}). */
    private String triggerCondition;

    /** Canal de diffusion configuré ({@code EMAIL}, {@code PUSH} ou {@code BOTH}). */
    private String notificationChannel;

    /** Indique si l'alerte a déjà été déclenchée ({@code true}) ou est encore en attente ({@code false}). */
    private Boolean isTriggered;

    /** Horodatage de création de l'alerte avec fuseau horaire. */
    private OffsetDateTime createdAt;

    /**
     * Convertit une entité persistante {@link Alert} en {@link AlertDto}.
     *
     * @param alert entité JPA source (non nulle)
     * @return instance de {@link AlertDto} peuplée à partir de l'entité
     */
    public static AlertDto fromEntity(Alert alert) {
        return AlertDto.builder()
                .id(alert.getId())
                .assetCode(alert.getAssetCode())
                .targetPrice(alert.getTargetPrice())
                .triggerCondition(alert.getTriggerCondition())
                .notificationChannel(alert.getNotificationChannel())
                .isTriggered(alert.getIsTriggered())
                .createdAt(alert.getCreatedAt())
                .build();
    }
}
