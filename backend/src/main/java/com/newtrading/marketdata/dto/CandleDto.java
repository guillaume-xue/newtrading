package com.newtrading.marketdata.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Objet de transfert de données (DTO) représentant une bougie boursière au format OHLCV.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CandleDto {

    /** Horodatage de début de la bougie (en UTC). */
    private Instant timestamp;

    /** Prix d'ouverture de la période. */
    private BigDecimal open;

    /** Prix le plus haut atteint durant la période. */
    private BigDecimal high;

    /** Prix le plus bas atteint durant la période. */
    private BigDecimal low;

    /** Prix de clôture de la période. */
    private BigDecimal close;

    /** Volume d'échanges enregistré sur la période. */
    private BigDecimal volume;
}
