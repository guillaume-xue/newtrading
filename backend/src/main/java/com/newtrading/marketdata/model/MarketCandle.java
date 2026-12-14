package com.newtrading.marketdata.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Entité JPA représentant une bougie de marché (OHLCV) persistée dans la table {@code market_candles}.
 * <p>
 * Garantit l'unicité d'une bougie par couple {@code (asset_code, timeframe, open_time)} et
 * indexe l'accès descendant par date d'ouverture pour accélérer la lecture de l'historique récent.
 * </p>
 */
@Entity
@Table(
    name = "market_candles",
    uniqueConstraints = {
        @UniqueConstraint(name = "uq_market_candles_record", columnNames = {"asset_code", "timeframe", "open_time"})
    },
    indexes = {
        @Index(name = "idx_candles_lookup", columnList = "asset_code, timeframe, open_time DESC")
    }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketCandle {

    /** Identifiant unique de la bougie. */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    /** Symbole de l'actif financier (12 caractères maximum). */
    @Column(name = "asset_code", nullable = false, length = 12)
    private String assetCode;

    /** Unité de temps de la bougie (ex. {@code "1D"}). */
    @Column(name = "timeframe", nullable = false, length = 5)
    @Builder.Default
    private String timeframe = "1D";

    /** Horodatage d'ouverture de la bougie. */
    @Column(name = "open_time", nullable = false)
    private Instant openTime;

    /** Prix d'ouverture. */
    @Column(name = "open_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal openPrice;

    /** Prix le plus haut sur la période. */
    @Column(name = "high_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal highPrice;

    /** Prix le plus bas sur la période. */
    @Column(name = "low_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal lowPrice;

    /** Prix de clôture. */
    @Column(name = "close_price", nullable = false, precision = 18, scale = 8)
    private BigDecimal closePrice;

    /** Volume d'échanges sur la période. */
    @Column(name = "volume", nullable = false, precision = 18, scale = 8)
    private BigDecimal volume;

    /** Horodatage d'insertion de l'enregistrement en base. */
    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
