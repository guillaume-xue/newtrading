package com.newtrading.portfolio.repository;

import com.newtrading.portfolio.model.SimulatedTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'accès, l'agrégation et l'historisation des entités
 * {@link SimulatedTransaction}.
 */
@Repository
public interface SimulatedTransactionRepository extends JpaRepository<SimulatedTransaction, UUID> {

    /**
     * Récupère l'historique paginé des transactions d'un portefeuille, trié par date d'exécution décroissante.
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @param pageable    paramètres de pagination et de tri
     * @return une page de {@link SimulatedTransaction}
     */
    Page<SimulatedTransaction> findByPortfolioIdOrderByExecutedAtDesc(UUID portfolioId, Pageable pageable);

    /**
     * Récupère toutes les transactions triées par ordre chronologique ascendant
     * pour reconstituer la courbe d'équité historique du portefeuille.
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @return la liste chronologique des transactions du portefeuille
     */
    List<SimulatedTransaction> findByPortfolioIdOrderByExecutedAtAsc(UUID portfolioId);

    /**
     * Récupère l'ensemble des transactions d'un portefeuille portant sur un actif spécifique.
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @param assetCode   symbole de l'actif
     * @return la liste des transactions associées à l'actif
     */
    List<SimulatedTransaction> findByPortfolioIdAndAssetCode(UUID portfolioId, String assetCode);

    /**
     * Calcule la quantité nette détenue sur un actif pour un portefeuille donné
     * ({@code BUY} ajouté, {@code SELL} soustrait).
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @param assetCode   symbole de l'actif
     * @return la quantité nette courante (ou {@code 0} en l'absence de mouvement)
     */
    @Query("""
        SELECT COALESCE(SUM(CASE WHEN t.orderDirection = 'BUY' THEN t.quantity ELSE -t.quantity END), 0)
        FROM SimulatedTransaction t
        WHERE t.portfolio.id = :portfolioId AND t.assetCode = :assetCode
    """)
    BigDecimal calculatePositionNetQuantity(@Param("portfolioId") UUID portfolioId, @Param("assetCode") String assetCode);

    /**
     * Projection agrégée exécutée directement par PostgreSQL :
     * Renvoie le symbole et la quantité nette restante (uniquement les positions actives).
     */
    interface HoldingProjection {

        /**
         * Retourne le symbole de l'actif détenu.
         *
         * @return le code de l'actif
         */
        String getAssetCode();

        /**
         * Retourne la quantité nette positive détenue sur l'actif.
         *
         * @return la quantité nette restante
         */
        BigDecimal getNetQuantity();
    }

    /**
     * Agrège les positions actives (quantité nette strictement positive) d'un portefeuille.
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @return la liste des projections {@link HoldingProjection} pour chaque position ouverte
     */
    @Query("""
        SELECT t.assetCode AS assetCode,
               SUM(CASE WHEN t.orderDirection = 'BUY' THEN t.quantity ELSE -t.quantity END) AS netQuantity
        FROM SimulatedTransaction t
        WHERE t.portfolio.id = :portfolioId
        GROUP BY t.assetCode
        HAVING SUM(CASE WHEN t.orderDirection = 'BUY' THEN t.quantity ELSE -t.quantity END) > 0
    """)
    List<HoldingProjection> findActiveHoldingsByPortfolioId(@Param("portfolioId") UUID portfolioId);
}
