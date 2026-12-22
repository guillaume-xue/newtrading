package com.newtrading.charts.repository;

import com.newtrading.charts.model.UserChart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'accès aux entités {@link UserChart},
 * systématiquement filtré par {@code userId} afin d'empêcher toute fuite inter-utilisateurs.
 */
@Repository
public interface UserChartRepository extends JpaRepository<UserChart, UUID> {

    /**
     * Récupère le graphique d'un utilisateur pour un actif et une unité de temps donnés.
     */
    Optional<UserChart> findByUserIdAndAssetCodeAndTimeframe(UUID userId, String assetCode, String timeframe);

    /**
     * Liste tous les graphiques d'un utilisateur, du plus récemment modifié au plus ancien.
     */
    List<UserChart> findByUserIdOrderByUpdatedAtDesc(UUID userId);

    /**
     * Récupère un graphique par son identifiant uniquement s'il appartient à l'utilisateur donné.
     */
    Optional<UserChart> findByIdAndUserId(UUID id, UUID userId);

    /**
     * Compte le nombre total de graphiques sauvegardés par un utilisateur.
     */
    long countByUserId(UUID userId);

    /**
     * Supprime le graphique d'un utilisateur pour un actif et une unité de temps donnés.
     */
    void deleteByUserIdAndAssetCodeAndTimeframe(UUID userId, String assetCode, String timeframe);
}
