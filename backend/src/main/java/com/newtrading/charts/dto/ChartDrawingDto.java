package com.newtrading.charts.dto;

import com.newtrading.charts.model.ChartDrawing;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Objet de transfert de données (DTO) représentant un tracé graphique exposé par l'API.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChartDrawingDto {

    /** Identifiant unique du tracé. */
    private UUID id;

    /** Type d'outil utilisé ({@code line}, {@code trendline}, {@code shape}, {@code fibo}, {@code text}). */
    private String toolType;

    /** Données géométriques et attributs du tracé. */
    private Map<String, Object> payload;

    /** Horodatage de création du tracé avec fuseau horaire. */
    private OffsetDateTime createdAt;

    /**
     * Convertit une entité {@link ChartDrawing} en {@link ChartDrawingDto}.
     *
     * @param drawing entité JPA source (non nulle)
     * @return instance de {@link ChartDrawingDto}
     */
    public static ChartDrawingDto fromEntity(ChartDrawing drawing) {
        return ChartDrawingDto.builder()
                .id(drawing.getId())
                .toolType(drawing.getToolType())
                .payload(drawing.getPayload())
                .createdAt(drawing.getCreatedAt())
                .build();
    }
}
