package com.newtrading.portfolio.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Objet de transfert de données (DTO) représentant un point d'évolution temporelle
 * de la valeur d'un portefeuille virtuel.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EquityPointResponse {

    /** Horodatage associé au point de valorisation. */
    private Instant timestamp;

    /** Valeur enregistrée à l'instant donné. */
    private BigDecimal value;
}
