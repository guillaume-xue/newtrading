package com.newtrading.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Requête d'authentification OAuth2 / OpenID Connect via Google ou Apple.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OAuth2LoginRequest {

    /** Fournisseur d'identité : {@code "GOOGLE"} ou {@code "APPLE"}. */
    @NotBlank(message = "Le fournisseur OAuth2 est obligatoire")
    @Pattern(regexp = "^(?i)(GOOGLE|APPLE)$", message = "Le fournisseur doit être GOOGLE ou APPLE")
    private String provider;

    /** Jeton d'identité (ID token) émis par Google ou Apple. */
    @NotBlank(message = "Le jeton d'authentification est obligatoire")
    private String token;
}
