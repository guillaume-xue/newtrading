package com.newtrading.marketdata.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Objet de transfert de données (DTO) représentant un actif affiché dans le screener de marché.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScreenerItemDto {

    /** Identifiant technique de l'entrée dans le screener. */
    private String id;

    /** Libellé ou nom complet de l'actif. */
    private String name;

    /** Symbole boursier ou de marché de l'actif. */
    private String symbol;

    /** Catégorie d'instrument (ex. action, indice, crypto). */
    private String category;

    /** Dernier prix connu de l'actif. */
    private BigDecimal currentPrice;

    /** Variation absolue du cours. */
    private BigDecimal change;

    /** Variation relative du cours en pourcentage. */
    private BigDecimal changePercent;

    /** Volume d'échanges de l'actif. */
    private BigDecimal volume;
}
