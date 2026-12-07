package com.newtrading.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

/**
 * Composant utilitaire responsable de la génération, de l'extraction des claims
 * et de la validation cryptographique des jetons JWT de l'application.
 */
@Component
public class JwtTokenProvider {

    private final SecretKey key;
    private final long expirationMs;

    /**
     * Initialise le fournisseur JWT avec la clé secrète HMAC et la durée de validité configurée.
     *
     * @param secretKey    clé secrète utilisée pour signer et vérifier les jetons
     * @param expirationMs durée de validité d'un jeton en millisecondes
     */
    public JwtTokenProvider(
            @Value("${application.security.jwt.secret-key}") String secretKey,
            @Value("${application.security.jwt.expiration-ms}") long expirationMs) {
        this.key = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    /**
     * Génère un jeton JWT signé contenant l'identifiant utilisateur en {@code subject}
     * ainsi que l'adresse e-mail en claim.
     *
     * @param userId identifiant unique de l'utilisateur
     * @param email  adresse e-mail de l'utilisateur
     * @return le jeton JWT compacté et signé
     */
    public String generateToken(UUID userId, String email) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(userId.toString())
                .claim("email", email)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(key)
                .compact();
    }

    /**
     * Extrait l'identifiant utilisateur ({@link UUID}) depuis le {@code subject} du jeton.
     *
     * @param token jeton JWT valide
     * @return l'identifiant {@link UUID} de l'utilisateur
     */
    public UUID getUserIdFromToken(String token) {
        Claims claims = getClaims(token);
        return UUID.fromString(claims.getSubject());
    }

    /**
     * Extrait l'adresse e-mail contenue dans le jeton JWT.
     *
     * @param token jeton JWT valide
     * @return l'adresse e-mail associée au jeton
     */
    public String getEmailFromToken(String token) {
        return getClaims(token).get("email", String.class);
    }

    /**
     * Vérifie la signature, l'intégrité et l'expiration du jeton JWT fourni.
     *
     * @param token jeton JWT à vérifier
     * @return {@code true} si le jeton est valide, {@code false} sinon
     */
    public boolean validateToken(String token) {
        try {
            getClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    /**
     * Analyse et vérifie la signature du jeton pour en extraire le corps de claims.
     *
     * @param token jeton JWT signé
     * @return les {@link Claims} extraits du jeton
     */
    private Claims getClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
