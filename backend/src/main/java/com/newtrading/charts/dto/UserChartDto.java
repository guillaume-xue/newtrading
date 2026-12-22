package com.newtrading.charts.dto;

import com.newtrading.charts.model.ChartDrawing;
import com.newtrading.charts.model.UserChart;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Objet de transfert de données (DTO) représentant un graphique utilisateur et ses tracés associés.
 * <p>
 * Masque l'entité interne {@code User} afin d'éviter toute exposition de données utilisateur sensibles.
 * </p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserChartDto {

    /** Identifiant unique du graphique. */
    private UUID id;

    /** Symbole de l'actif financier (ex. {@code AAPL}). */
    private String assetCode;

    /** Unité de temps du graphique (ex. {@code 1D}). */
    private String timeframe;

    /** Horodatage de dernière mise à jour du graphique avec fuseau horaire. */
    private OffsetDateTime updatedAt;

    /** Liste des tracés associés à ce graphique. */
    private List<ChartDrawingDto> drawings;

    /**
     * Convertit une entité {@link UserChart} et sa liste de tracés en {@link UserChartDto}.
     *
     * @param chart    entité JPA du graphique (non nulle)
     * @param drawings liste des tracés associés (peut être {@code null} ou vide)
     * @return instance de {@link UserChartDto}
     */
    public static UserChartDto fromEntity(UserChart chart, List<ChartDrawing> drawings) {
        List<ChartDrawingDto> drawingDtos = drawings == null
                ? Collections.emptyList()
                : drawings.stream().map(ChartDrawingDto::fromEntity).toList();

        return UserChartDto.builder()
                .id(chart.getId())
                .assetCode(chart.getAssetCode())
                .timeframe(chart.getTimeframe())
                .updatedAt(chart.getUpdatedAt())
                .drawings(drawingDtos)
                .build();
    }
}
