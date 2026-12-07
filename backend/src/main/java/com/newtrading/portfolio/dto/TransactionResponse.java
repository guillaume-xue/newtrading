package com.newtrading.portfolio.dto;

import com.newtrading.portfolio.model.SimulatedTransaction;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Objet de transfert de données (DTO) immuable représentant une transaction simulée exécutée.
 */
@Value
@Builder
public class TransactionResponse {

    /** Identifiant unique de la transaction. */
    UUID id;

    /** Identifiant du portefeuille virtuel concerné. */
    UUID portfolioId;

    /** Symbole de l'actif négocié. */
    String assetCode;

    /** Sens de la transaction ({@code "BUY"} ou {@code "SELL"}). */
    String orderDirection;

    /** Quantité d'actifs exécutée. */
    BigDecimal quantity;

    /** Prix unitaire d'exécution de la transaction. */
    BigDecimal executionPrice;

    /** Montant brut total de la transaction ({@code executionPrice * quantity}). */
    BigDecimal totalAmount;

    /** Horodatage d'exécution de la transaction avec fuseau horaire. */
    OffsetDateTime executedAt;

    /**
     * Convertit une entité {@link SimulatedTransaction} en {@link TransactionResponse}
     * en calculant le montant total exécuté.
     *
     * @param entity entité transaction source
     * @return instance immuable de {@link TransactionResponse}
     */
    public static TransactionResponse fromEntity(SimulatedTransaction entity) {
        return TransactionResponse.builder()
                .id(entity.getId())
                .portfolioId(entity.getPortfolio() != null ? entity.getPortfolio().getId() : null)
                .assetCode(entity.getAssetCode())
                .orderDirection(entity.getOrderDirection())
                .quantity(entity.getQuantity())
                .executionPrice(entity.getExecutionPrice())
                .totalAmount(entity.getExecutionPrice().multiply(entity.getQuantity()))
                .executedAt(entity.getExecutedAt())
                .build();
    }
}
