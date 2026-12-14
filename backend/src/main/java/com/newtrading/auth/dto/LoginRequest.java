package com.newtrading.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

/**
 * Requête entrante pour l'authentification d'un utilisateur par e-mail et mot de passe.
 *
 * @param email    adresse e-mail obligatoire et au format valide
 * @param password mot de passe en clair obligatoire à vérifier contre le hash stocké
 */
public record LoginRequest(
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    String email,

    @NotBlank(message = "Le mot de passe est obligatoire")
    String password
) {}
