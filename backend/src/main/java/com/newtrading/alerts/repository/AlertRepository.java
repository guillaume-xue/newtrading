package com.newtrading.alerts.repository;

import com.newtrading.alerts.model.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'accès et la requête des entités {@link Alert} en base PostgreSQL.
 */
@Repository
public interface AlertRepository extends JpaRepository<Alert, UUID> {

    /**
     * Récupère toutes les alertes associées à un utilisateur donné.
     *
     * @param userId identifiant unique de l'utilisateur
     * @return la liste des alertes de l'utilisateur
     */
    List<Alert> findByUserId(UUID userId);

    /**
     * Récupère les alertes non encore déclenchées ({@code is_triggered = false}) pour un actif donné.
     * <p>
     * Conçue pour exploiter l'index partiel PostgreSQL {@code idx_alerts_lookup} afin d'optimiser
     * l'évaluation continue des cotations en temps réel.
     * </p>
     *
     * @param assetCode symbole de l'actif surveillé
     * @return la liste des alertes actives pour cet actif
     */
    // Exploite directement l'index partiel PostgreSQL (idx_alerts_lookup)
    List<Alert> findByAssetCodeAndIsTriggeredFalse(String assetCode);
}
