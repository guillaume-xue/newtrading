package com.newtrading.portfolio.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Requête entrante pour la passation d'un ordre simulé d'achat ou de vente.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlaceOrderRequest {

    /** Symbole de l'actif financier concerné (entre 1 et 12 caractères). */
    @NotBlank(message = "Le code de l'actif est obligatoire")
    @Size(min = 1, max = 12, message = "Le symbole ne doit pas dépasser 12 caractères")
    private String assetCode;

    /** Sens de l'ordre : {@code "BUY"} ou {@code "SELL"}. */
    @NotBlank(message = "La direction de l'ordre est obligatoire")
    @Pattern(regexp = "^(BUY|SELL)$", message = "La direction de l'ordre doit être BUY ou SELL")
    private String orderDirection;

    /** Quantité d'actifs à acheter ou vendre, strictement positive. */
    @NotNull(message = "La quantité est obligatoire")
    @DecimalMin(value = "0.00000001", inclusive = true, message = "La quantité doit être strictement positive")
    private BigDecimal quantity;
}
