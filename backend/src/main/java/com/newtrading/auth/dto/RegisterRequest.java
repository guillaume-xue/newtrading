package com.newtrading.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Requête entrante pour la création d'un compte utilisateur local.
 * <p>
 * Impose des règles de format d'e-mail et de complexité du mot de passe (longueur, casse, chiffre
 * et caractère spécial).
 * </p>
 *
 * @param email    adresse e-mail unique de l'utilisateur
 * @param password mot de passe respectant la politique de sécurité (8 à 64 caractères, chiffre, minuscule, majuscule et caractère spécial)
 */
public record RegisterRequest(
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    String email,

    @NotBlank(message = "Le mot de passe est obligatoire")
    @Size(min = 8, max = 64, message = "Le mot de passe doit comporter entre 8 et 64 caractères")
    @Pattern(
        regexp = "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!._-]).*$",
        message = "Le mot de passe doit contenir au moins un chiffre, une minuscule, une majuscule et un caractère spécial"
    )
    String password
) {}
