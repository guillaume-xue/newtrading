package com.newtrading.auth.repository;

import com.newtrading.auth.model.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository Spring Data JPA pour les opérations de persistance et de recherche sur {@link User}.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Recherche un utilisateur par son adresse e-mail.
     *
     * @param email adresse e-mail recherchée
     * @return un {@link Optional} contenant l'utilisateur s'il existe
     */
    Optional<User> findByEmail(String email);

    /**
     * Vérifie si un compte existe déjà pour l'adresse e-mail fournie.
     *
     * @param email adresse e-mail à vérifier
     * @return {@code true} si l'e-mail est déjà utilisé, {@code false} sinon
     */
    boolean existsByEmail(String email);

    /**
     * Recherche un utilisateur à partir de son identifiant fournisseur OAuth.
     *
     * @param oauthId identifiant externe OAuth
     * @return un {@link Optional} contenant l'utilisateur correspondant s'il existe
     */
    Optional<User> findByOauthId(String oauthId);

    /**
     * Verrouille la ligne utilisateur en écriture pour sérialiser les opérations soumises à quota.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.id = :userId")
    Optional<User> findByIdForUpdate(@Param("userId") UUID userId);
}
