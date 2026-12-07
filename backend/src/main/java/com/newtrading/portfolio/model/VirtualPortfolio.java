package com.newtrading.portfolio.model;

import com.newtrading.auth.model.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Entité JPA représentant le portefeuille virtuel d'un utilisateur dans la table
 * {@code virtual_portfolios}.
 * <p>
 * Chaque {@link User} possède un unique portefeuille associant un capital initial et un solde
 * courant exprimés en {@link BigDecimal} ({@code NUMERIC(18, 8)}).
 * </p>
 */
@Entity
@Table(name = "virtual_portfolios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VirtualPortfolio {

    /** Identifiant unique du portefeuille virtuel (UUID v4). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Utilisateur propriétaire du portefeuille (relation un-pour-un unique). */
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false, unique = true)
    private User user;

    /** Solde de trésorerie virtuel actuellement disponible. */
    @Column(name = "current_balance", nullable = false, precision = 18, scale = 8)
    private BigDecimal currentBalance;

    /** Capital virtuel initial alloué à la création du portefeuille. */
    @Column(name = "initial_balance", nullable = false, precision = 18, scale = 8)
    private BigDecimal initialBalance;

    /** Horodatage de création du portefeuille avec fuseau horaire. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;
}
