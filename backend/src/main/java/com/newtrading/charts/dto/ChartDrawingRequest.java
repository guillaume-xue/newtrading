package com.newtrading.charts.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Requête entrante représentant un tracé graphique à sauvegarder.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChartDrawingRequest {

    /** Type d'outil de tracé autorisé. */
    @NotBlank(message = "Le type d'outil est requis")
    @Size(max = 50, message = "Le type d'outil ne peut dépasser 50 caractères")
    @Pattern(
            regexp = "^(line|trendline|shape|fibo|text)$",
            message = "Le type d'outil doit être 'line', 'trendline', 'shape', 'fibo' ou 'text'"
    )
    private String toolType;

    /** Données géométriques et propriétés du tracé (objet JSON non vide). */
    @NotNull(message = "Le payload du tracé est requis")
    @NotEmpty(message = "Le payload du tracé ne peut pas être vide")
    private Map<String, Object> payload;
}
