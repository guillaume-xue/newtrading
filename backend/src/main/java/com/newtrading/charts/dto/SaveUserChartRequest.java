package com.newtrading.charts.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Requête entrante pour la sauvegarde d'un graphique utilisateur et de ses tracés.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SaveUserChartRequest {

    /** Symbole de l'actif financier concerné (12 caractères maximum). */
    @NotBlank(message = "Le symbole de l'actif est requis")
    @Size(max = 12, message = "Le symbole ne peut dépasser 12 caractères")
    private String assetCode;

    /** Unité de temps du graphique (10 caractères maximum). */
    @NotBlank(message = "L'unité de temps est requise")
    @Size(max = 10, message = "L'unité de temps ne peut dépasser 10 caractères")
    private String timeframe;

    /** Liste des tracés à associer au graphique (peut être vide, mais non nulle). */
    @NotNull(message = "La liste des tracés est requise")
    private List<@NotNull(message = "Un tracé ne peut pas être nul") @Valid ChartDrawingRequest> drawings;
}
