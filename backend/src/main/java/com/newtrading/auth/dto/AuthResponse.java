package com.newtrading.auth.dto;

import java.util.UUID;

/**
 * Réponse d'authentification retournée suite à une inscription ou une connexion réussie.
 *
 * @param accessToken jeton JWT signé utilisé pour authentifier les requêtes suivantes
 * @param tokenType   type de jeton d'authentification (par défaut {@code "Bearer"})
 * @param userId      identifiant unique ({@link UUID}) de l'utilisateur authentifié
 * @param email       adresse e-mail de l'utilisateur authentifié
 */
public record AuthResponse(
    String accessToken,
    String tokenType,
    UUID userId,
    String email
) {
    /**
     * Construit une réponse d'authentification avec le type de jeton {@code "Bearer"} par défaut.
     *
     * @param accessToken jeton JWT généré pour la session
     * @param userId      identifiant unique de l'utilisateur
     * @param email       adresse e-mail de l'utilisateur
     */
    public AuthResponse(String accessToken, UUID userId, String email) {
        this(accessToken, "Bearer", userId, email);
    }
}
