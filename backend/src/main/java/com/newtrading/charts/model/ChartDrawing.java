package com.newtrading.charts.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Entité JPA représentant un tracé/annotation sur un graphique utilisateur dans la table {@code chart_drawings}.
 * <p>
 * Stocke la géométrie et les propriétés du tracé au format JSONB PostgreSQL ({@code payload}).
 * </p>
 */
@Entity
@Table(
        name = "chart_drawings",
        indexes = {
                @Index(name = "idx_chart_drawings_chart_id", columnList = "chart_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChartDrawing {

    /** Identifiant unique du tracé (UUID v4). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Graphique utilisateur auquel appartient ce tracé. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "chart_id", referencedColumnName = "id", nullable = false)
    private UserChart chart;

    /** Type d'outil de tracé (ex. {@code line}, {@code trendline}, {@code shape}, {@code fibo}, {@code text}). */
    @Column(name = "tool_type", nullable = false, length = 50)
    private String toolType;

    /** Données géométriques et attributs du tracé persistés en JSONB. */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "payload", nullable = false)
    private Map<String, Object> payload;

    /** Horodatage de création du tracé avec fuseau horaire. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;
}
