package com.newtrading.marketdata.repository;

import com.newtrading.marketdata.model.MarketCandle;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'interrogation et la persistance des bougies {@link MarketCandle}.
 */
@Repository
public interface MarketCandleRepository extends JpaRepository<MarketCandle, UUID> {

    /**
     * Récupère l'historique complet pour un actif et un timeframe, trié par date croissante (prêt pour Lightweight Charts).
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps de la bougie
     * @return la liste ordonnée des bougies du plus ancien au plus récent
     */
    List<MarketCandle> findByAssetCodeAndTimeframeOrderByOpenTimeAsc(String assetCode, String timeframe);

    /**
     * Récupère la toute dernière bougie enregistrée en base pour vérifier la fraîcheur des données.
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps de la bougie
     * @return la dernière bougie disponible le cas échéant
     */
    Optional<MarketCandle> findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(String assetCode, String timeframe);

    /**
     * Récupère les bougies sur une plage temporelle donnée (ex: zoom graphique).
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps de la bougie
     * @param start     borne temporelle inférieure (incluse selon requête JPA)
     * @param end       borne temporelle supérieure
     * @return la liste des bougies comprises dans l'intervalle, triée par date croissante
     */
    List<MarketCandle> findByAssetCodeAndTimeframeAndOpenTimeBetweenOrderByOpenTimeAsc(
            String assetCode,
            String timeframe,
            Instant start,
            Instant end
    );

    /**
     * Récupère les N dernières bougies ordonnées par date d'ouverture décroissante selon la pagination fournie.
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps de la bougie
     * @param pageable  paramètres de limitation et de pagination
     * @return la liste des bougies les plus récentes
     */
    @Query("SELECT c FROM MarketCandle c WHERE c.assetCode = :assetCode AND c.timeframe = :timeframe ORDER BY c.openTime DESC")
    List<MarketCandle> findLatestCandles(
            @Param("assetCode") String assetCode,
            @Param("timeframe") String timeframe,
            Pageable pageable
    );

    /**
     * Vérifie la présence de bougies pour savoir si une synchronisation externe est nécessaire.
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps de la bougie
     * @return {@code true} si au moins une bougie existe en base, {@code false} sinon
     */
    boolean existsByAssetCodeAndTimeframe(String assetCode, String timeframe);
}
