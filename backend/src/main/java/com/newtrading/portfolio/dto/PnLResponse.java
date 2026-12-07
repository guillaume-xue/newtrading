package com.newtrading.portfolio.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Objet de transfert de données (DTO) consolidant la valorisation du portefeuille virtuel,
 * les positions actives, la répartition par catégorie et les indicateurs de PnL.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PnLResponse {

    /** Identifiant unique du portefeuille virtuel. */
    private UUID portfolioId;

    /** Solde de liquidités (cash) actuellement disponible sur le portefeuille. */
    private BigDecimal currentBalance;

    /** Valeur totale du portefeuille (liquidités disponibles + valorisation des positions ouvertes). */
    private BigDecimal totalPortfolioValue;

    /** Plus-value ou moins-value latente globale non réalisée sur les positions ouvertes. */
    private BigDecimal totalUnrealizedPnL;

    /** Performance globale du portefeuille exprimée en pourcentage. */
    private BigDecimal totalPnLPercentage;

    /** Liste détaillée des positions actives détenues. */
    private List<PositionDto> positions;

    /** Répartition de la valeur du portefeuille par catégorie d'actif. */
    private List<AllocationDto> allocations;

    /**
     * Représentation détaillée d'une position ouverte sur un actif donné.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PositionDto {

        /** Symbole de l'actif détenu. */
        private String assetCode;

        /** Catégorie de l'actif (ex. action, indice, crypto). */
        private String category;

        /** Quantité nette détenue. */
        private BigDecimal quantity;

        /** Prix moyen pondéré d'acquisition (PRU). */
        private BigDecimal averagePrice;

        /** Prix courant ou de référence de l'actif. */
        private BigDecimal currentPrice;

        /** Valorisation courante de la position ({@code quantity * currentPrice}). */
        private BigDecimal valuation;

        /** Gain ou perte latent sur la position. */
        private BigDecimal unrealizedPnL;

        /** Gain ou perte latent sur la position exprimé en pourcentage. */
        private BigDecimal unrealizedPnLPercentage;
    }

    /**
     * Représentation de l'allocation d'une catégorie d'actif au sein du portefeuille.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AllocationDto {

        /** Nom de la catégorie d'actif. */
        private String category;

        /** Montant alloué à cette catégorie. */
        private BigDecimal amount;

        /** Part de cette catégorie dans la valeur totale, exprimée en pourcentage. */
        private BigDecimal percentage;
    }
}
