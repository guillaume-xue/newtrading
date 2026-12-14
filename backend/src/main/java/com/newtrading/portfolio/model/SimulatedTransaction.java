package com.newtrading.portfolio.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Entité JPA représentant une opération d'achat ou de vente simulée dans la table
 * {@code simulated_transactions}.
 * <p>
 * Conserve l'historique immuable de chaque exécution d'ordre rattachée à un {@link VirtualPortfolio}.
 * </p>
 */
@Entity
@Table(name = "simulated_transactions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SimulatedTransaction {

    /** Identifiant unique de la transaction (UUID v4). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Portefeuille virtuel associé à la transaction (chargement paresseux, ignoré lors de la sérialisation JSON). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "portfolio_id", referencedColumnName = "id", nullable = false)
    @JsonIgnore
    private VirtualPortfolio portfolio;

    /** Symbole de l'actif négocié (12 caractères maximum). */
    @Column(name = "asset_code", nullable = false, length = 12)
    private String assetCode;

    /** Sens de l'ordre : {@code "BUY"} ou {@code "SELL"}. */
    @Column(name = "order_direction", nullable = false, length = 4)
    private String orderDirection; // "BUY" ou "SELL"

    /** Quantité négociée avec précision décimale {@code NUMERIC(18, 8)}. */
    @Column(name = "quantity", nullable = false, precision = 18, scale = 8)
    private BigDecimal quantity;

    /** Prix unitaire d'exécution avec précision décimale {@code NUMERIC(18, 8)}. */
    @Column(name = "execution_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal executionPrice;

    /** Date et heure d'exécution enregistrées automatiquement à la création. */
    @CreationTimestamp
    @Column(name = "executed_at", nullable = false, updatable = false)
    private OffsetDateTime executedAt;
}
