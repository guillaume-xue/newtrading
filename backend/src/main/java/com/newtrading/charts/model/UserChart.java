package com.newtrading.charts.model;

import com.newtrading.auth.model.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Entité JPA représentant un graphique personnalisé d'un utilisateur dans la table {@code user_charts}.
 * <p>
 * Garantit l'unicité par triplet {@code (user_id, asset_code, timeframe)} et l'isolation stricte
 * par utilisateur via la relation obligatoire vers {@link User}.
 * </p>
 */
@Entity
@Table(
        name = "user_charts",
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_user_chart", columnNames = {"user_id", "asset_code", "timeframe"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserChart {

    /** Identifiant unique du graphique (UUID v4). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Utilisateur propriétaire du graphique (chargement paresseux). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    private User user;

    /** Symbole de l'actif financier (ex. {@code AAPL}, {@code BTC}). */
    @Column(name = "asset_code", nullable = false, length = 12)
    private String assetCode;

    /** Unité de temps du graphique (ex. {@code 1D}, {@code 1H}). */
    @Column(name = "timeframe", nullable = false, length = 10)
    private String timeframe;

    /** Horodatage de dernière mise à jour du graphique avec fuseau horaire. */
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;
}
