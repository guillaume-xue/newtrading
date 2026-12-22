package com.newtrading.charts.repository;

import com.newtrading.charts.model.ChartDrawing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'accès aux tracés {@link ChartDrawing} d'un graphique utilisateur.
 */
@Repository
public interface ChartDrawingRepository extends JpaRepository<ChartDrawing, UUID> {

    /**
     * Récupère les tracés d'un graphique triés par ordre chronologique de création.
     */
    List<ChartDrawing> findByChartIdOrderByCreatedAtAsc(UUID chartId);

    /**
     * Récupère les tracés d'un graphique en vérifiant que celui-ci appartient à l'utilisateur.
     */
    List<ChartDrawing> findByChartIdAndChartUserIdOrderByCreatedAtAsc(UUID chartId, UUID userId);

    /**
     * Récupère un tracé par son identifiant uniquement si son graphique appartient à l'utilisateur.
     */
    Optional<ChartDrawing> findByIdAndChartUserId(UUID id, UUID userId);

    /**
     * Supprime tous les tracés associés à un graphique.
     */
    void deleteByChartId(UUID chartId);

    /**
     * Supprime tous les tracés d'un graphique uniquement s'il appartient à l'utilisateur.
     */
    void deleteByChartIdAndChartUserId(UUID chartId, UUID userId);
}
