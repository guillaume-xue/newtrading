package com.newtrading.alerts.model;

import com.newtrading.auth.model.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Entité JPA représentant une alerte de prix configurée par un utilisateur dans la table {@code alerts}.
 * <p>
 * Utilise {@link UUID} comme clé primaire, {@link BigDecimal} ({@code NUMERIC(18, 8)}) pour la précision
 * des seuils de prix et {@link OffsetDateTime} ({@code TIMESTAMPTZ}) pour l'horodatage.
 * </p>
 */
@Entity
@Table(name = "alerts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Alert {

    /** Identifiant unique de l'alerte (UUID v4 généré côté base/JPA). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Utilisateur propriétaire de l'alerte (chargement paresseux pour éviter les jointures superflues). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user;

    /** Code/symbole de l'actif surveillé (ex. {@code AAPL}, {@code NVDA}). */
    @Column(name = "asset_code", nullable = false, length = 12)
    private String assetCode;

    /** Prix cible surveillé avec une précision de 18 chiffres et 8 décimales. */
    @Column(name = "target_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal targetPrice;

    /** Condition de déclenchement attendue ({@code "ABOVE"} ou {@code "BELOW"}). */
    @Column(name = "trigger_condition", nullable = false, length = 10)
    private String triggerCondition; // "ABOVE" ou "BELOW"

    /** Canal de notification cible ({@code "EMAIL"}, {@code "PUSH"} ou {@code "BOTH"}). */
    @Column(name = "notification_channel", nullable = false, length = 10)
    private String notificationChannel; // "EMAIL", "PUSH", "BOTH"

    /** État de déclenchement de l'alerte ({@code false} tant qu'elle est active en attente d'évaluation). */
    @Column(name = "is_triggered", nullable = false)
    @Builder.Default
    private Boolean isTriggered = false;

    /** Date et heure de création de l'enregistrement, renseignées automatiquement à l'insertion. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;
}
