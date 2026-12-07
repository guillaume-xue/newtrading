package com.newtrading.marketdata.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Objet de transfert de données (DTO) représentant une cotation de marché pour un actif.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuoteDto {

    /** Symbole de l'actif coté. */
    private String symbol;

    /** Prix courant ou de référence de l'actif. */
    private BigDecimal price;

    /** Variation absolue du prix par rapport à la référence. */
    private BigDecimal change;

    /** Variation relative exprimée en pourcentage. */
    private BigDecimal changePercent;

    /** Volume associé à la cotation. */
    private BigDecimal volume;

    /** Horodatage de la cotation. */
    private Instant timestamp;
}
