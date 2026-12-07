package com.newtrading.auth.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Entité JPA représentant un compte utilisateur dans la table {@code users}.
 * <p>
 * Prend en charge l'authentification locale (via {@code passwordHash}) ainsi que l'authentification
 * fédérée externe (ex. Google OAuth 2.0 via {@code authProvider} et {@code oauthId}).
 * </p>
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    /** Identifiant unique de l'utilisateur (UUID v4). */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    /** Adresse e-mail unique de l'utilisateur servant d'identifiant de connexion. */
    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    /** Empreinte BCrypt du mot de passe (peut être {@code null} pour un compte OAuth uniquement). */
    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    /** Fournisseur d'authentification du compte (ex. {@code "LOCAL"} ou {@code "GOOGLE"}). */
    @Column(name = "auth_provider", nullable = false, length = 50)
    @Builder.Default
    private String authProvider = "LOCAL";

    /** Identifiant unique du compte chez le fournisseur OAuth externe, le cas échéant. */
    @Column(name = "oauth_id", unique = true, length = 255)
    private String oauthId;

    /** Horodatage de création du compte en base de données avec fuseau horaire. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;
}
