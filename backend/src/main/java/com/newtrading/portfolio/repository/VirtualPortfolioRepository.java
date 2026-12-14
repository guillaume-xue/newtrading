package com.newtrading.portfolio.repository;

import com.newtrading.portfolio.model.VirtualPortfolio;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour l'accès et le verrouillage concurrentiel des entités
 * {@link VirtualPortfolio}.
 */
@Repository
public interface VirtualPortfolioRepository extends JpaRepository<VirtualPortfolio, UUID> {

    /**
     * Recherche le portefeuille par l'ID de l'utilisateur.
     *
     * @param userId identifiant unique de l'utilisateur
     * @return un {@link Optional} contenant le portefeuille s'il existe
     */
    Optional<VirtualPortfolio> findByUserId(UUID userId);

    /**
     * Bonne pratique en finance/trading : verrou pessimiste (SELECT ... FOR UPDATE)
     * pour empêcher les conditions de course (double dépense) lors de l'exécution d'un ordre.
     *
     * @param userId identifiant unique de l'utilisateur
     * @return un {@link Optional} contenant le portefeuille verrouillé en écriture s'il existe
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM VirtualPortfolio p WHERE p.user.id = :userId")
    Optional<VirtualPortfolio> findByUserIdWithLock(@Param("userId") UUID userId);
}
