package com.newtrading.auth.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.auth.dto.AuthResponse;
import com.newtrading.auth.dto.OAuth2LoginRequest;
import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.portfolio.model.VirtualPortfolio;
import com.newtrading.portfolio.repository.VirtualPortfolioRepository;
import com.newtrading.shared.exception.BusinessException;
import com.newtrading.shared.security.JwtTokenProvider;
import lombok.extern.slf4j.Slf4j;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.RSAPublicKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service gérant l'authentification fédérée via Google et Apple, la création ou liaison
 * du compte {@link User}, l'initialisation du {@link VirtualPortfolio} et l'émission d'un {@link AuthResponse}[span_1](start_span)[span_1](end_span)[span_2](start_span)[span_2](end_span).
 */
@Service
@Slf4j
public class OAuth2Service {

    private static final String APPLE_KEYS_URL = "https://appleid.apple.com/auth/keys";
    private static final String APPLE_ISSUER = "https://appleid.apple.com";
    private static final BigDecimal DEFAULT_INITIAL_BALANCE = new BigDecimal("100000.00000000");

    private final UserRepository userRepository;
    private final VirtualPortfolioRepository portfolioRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    private final String googleClientId;
    private final String appleClientId;

    private final Map<String, PublicKey> appleKeyCache = new ConcurrentHashMap<>();
    private volatile Instant appleKeyCacheExpiresAt = Instant.EPOCH;

    @Autowired
    public OAuth2Service(
            UserRepository userRepository,
            VirtualPortfolioRepository portfolioRepository,
            JwtTokenProvider jwtTokenProvider,
            ObjectMapper objectMapper,
            @Value("${application.oauth2.google.client-id:}") String googleClientId,
            @Value("${application.oauth2.apple.client-id:}") String appleClientId) {
        this(
                userRepository,
                portfolioRepository,
                jwtTokenProvider,
                objectMapper,
                RestClient.create(),
                googleClientId,
                appleClientId
        );
    }

    OAuth2Service(
            UserRepository userRepository,
            VirtualPortfolioRepository portfolioRepository,
            JwtTokenProvider jwtTokenProvider,
            ObjectMapper objectMapper,
            RestClient restClient,
            String googleClientId,
            String appleClientId) {
        this.userRepository = userRepository;
        this.portfolioRepository = portfolioRepository;
        this.jwtTokenProvider = jwtTokenProvider;
        this.objectMapper = objectMapper;
        this.restClient = restClient;
        this.googleClientId = googleClientId;
        this.appleClientId = appleClientId;
    }

    /**
     * Authentifie un utilisateur via Google ou Apple et retourne une {@link AuthResponse} contenant le JWT[span_3](start_span)[span_3](end_span).
     *
     * @param request requête contenant le fournisseur et le jeton d'identité
     * @return réponse d'authentification avec jeton JWT et identifiants utilisateur[span_4](start_span)[span_4](end_span)
     */
    @Transactional
    public AuthResponse authenticate(OAuth2LoginRequest request) {
        String provider = request.getProvider().toUpperCase(Locale.ROOT).trim();

        OAuthProfile profile = switch (provider) {
            case "GOOGLE" -> verifyGoogleToken(request.getToken());
            case "APPLE" -> verifyAppleToken(request.getToken());
            default -> throw new BusinessException(
                    "Fournisseur OAuth2 non supporté : " + provider,
                    HttpStatus.BAD_REQUEST,
                    "UNSUPPORTED_OAUTH_PROVIDER"
            );
        };

        User user = getOrCreateUser(profile);
        ensureVirtualPortfolioExists(user);

        String jwt = jwtTokenProvider.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(jwt, user.getId(), user.getEmail());
    }

    private OAuthProfile verifyGoogleToken(String idToken) {
        try {
            String body = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .scheme("https")
                            .host("oauth2.googleapis.com")
                            .path("/tokeninfo")
                            .queryParam("id_token", idToken)
                            .build())
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(body);

            if (googleClientId != null && !googleClientId.isBlank()) {
                String aud = root.path("aud").asText("");
                if (!googleClientId.equals(aud)) {
                    throw new BusinessException("Audience (client_id) Google invalide", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
                }
            }

            boolean emailVerified = "true".equalsIgnoreCase(root.path("email_verified").asText("false"));
            String email = root.path("email").asText("").trim().toLowerCase(Locale.ROOT);
            if (email.isBlank() || !emailVerified) {
                throw new BusinessException("Adresse e-mail Google manquante ou non vérifiée", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            String sub = root.path("sub").asText("").trim();
            if (sub.isBlank()) {
                throw new BusinessException("Identifiant sujet (sub) Google absent", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            return new OAuthProfile("GOOGLE", "GOOGLE:" + sub, email);
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            log.warn("Échec de vérification du jeton Google : {}", e.getMessage());
            throw new BusinessException("Jeton Google invalide ou expiré", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
        }
    }

    private OAuthProfile verifyAppleToken(String idToken) {
        try {
            String[] parts = idToken.split("\\.");
            if (parts.length != 3) {
                throw new BusinessException("Format de jeton Apple invalide", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            Base64.Decoder decoder = Base64.getUrlDecoder();
            JsonNode header = objectMapper.readTree(new String(decoder.decode(parts[0]), StandardCharsets.UTF_8));
            JsonNode payload = objectMapper.readTree(new String(decoder.decode(parts[1]), StandardCharsets.UTF_8));

            String kid = header.path("kid").asText("");
            String alg = header.path("alg").asText("");
            if (!"RS256".equals(alg) || kid.isBlank()) {
                throw new BusinessException("En-tête JWT Apple non supporté", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            PublicKey publicKey = getApplePublicKey(kid);
            verifyJwtRs256Signature(parts[0] + "." + parts[1], parts[2], publicKey);

            if (!APPLE_ISSUER.equals(payload.path("iss").asText(""))) {
                throw new BusinessException("Émetteur Apple invalide", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            if (appleClientId != null && !appleClientId.isBlank()) {
                String aud = payload.path("aud").asText("");
                if (!appleClientId.equals(aud)) {
                    throw new BusinessException("Audience (client_id) Apple invalide", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
                }
            }

            long expEpochSeconds = payload.path("exp").asLong(0L);
            if (expEpochSeconds <= Instant.now().getEpochSecond()) {
                throw new BusinessException("Jeton Apple expiré", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            String email = payload.path("email").asText("").trim().toLowerCase(Locale.ROOT);
            if (email.isBlank()) {
                throw new BusinessException("Adresse e-mail absente du jeton Apple", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            String sub = payload.path("sub").asText("").trim();
            if (sub.isBlank()) {
                throw new BusinessException("Identifiant sujet (sub) Apple absent", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
            }

            return new OAuthProfile("APPLE", "APPLE:" + sub, email);
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            log.warn("Échec de vérification du jeton Apple : {}", e.getMessage());
            throw new BusinessException("Jeton Apple invalide ou expiré", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
        }
    }

    private PublicKey getApplePublicKey(String kid) throws Exception {
        Instant now = Instant.now();
        if (now.isBefore(appleKeyCacheExpiresAt) && appleKeyCache.containsKey(kid)) {
            return appleKeyCache.get(kid);
        }

        String jwksJson = restClient.get()
                .uri(APPLE_KEYS_URL)
                .retrieve()
                .body(String.class);

        JsonNode keys = objectMapper.readTree(jwksJson).path("keys");
        Map<String, PublicKey> freshKeys = new ConcurrentHashMap<>();
        Base64.Decoder decoder = Base64.getUrlDecoder();
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");

        for (JsonNode keyNode : keys) {
            if ("RSA".equals(keyNode.path("kty").asText())) {
                String keyId = keyNode.path("kid").asText();
                java.math.BigInteger modulus = new java.math.BigInteger(1, decoder.decode(keyNode.path("n").asText()));
                java.math.BigInteger exponent = new java.math.BigInteger(1, decoder.decode(keyNode.path("e").asText()));
                PublicKey key = keyFactory.generatePublic(new RSAPublicKeySpec(modulus, exponent));
                freshKeys.put(keyId, key);
            }
        }

        appleKeyCache.clear();
        appleKeyCache.putAll(freshKeys);
        appleKeyCacheExpiresAt = now.plusSeconds(3600);

        PublicKey resolved = appleKeyCache.get(kid);
        if (resolved == null) {
            throw new BusinessException("Clé publique Apple introuvable pour kid=" + kid, HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
        }
        return resolved;
    }

    private void verifyJwtRs256Signature(String signingInput, String base64UrlSignature, PublicKey publicKey) throws Exception {
        byte[] signatureBytes = Base64.getUrlDecoder().decode(base64UrlSignature);
        Signature signature = Signature.getInstance("SHA256withRSA");
        signature.initVerify(publicKey);
        signature.update(signingInput.getBytes(StandardCharsets.US_ASCII));
        if (!signature.verify(signatureBytes)) {
            throw new BusinessException("Signature JWT Apple invalide", HttpStatus.UNAUTHORIZED, "INVALID_OAUTH_TOKEN");
        }
    }

    private User getOrCreateUser(OAuthProfile profile) {
        Optional<User> existingByEmail = userRepository.findByEmail(profile.email());
        if (existingByEmail.isPresent()) {
            User user = existingByEmail.get();
            if (user.getOauthId() == null || user.getOauthId().isBlank()) {
                user.setOauthId(profile.oauthId());
                user.setAuthProvider(profile.provider());
                return userRepository.save(user);
            }
            return user;
        }

        User newUser = User.builder()
                .email(profile.email())
                .passwordHash(null)
                .authProvider(profile.provider())
                .oauthId(profile.oauthId())
                .build();

        return userRepository.save(newUser);
    }

    private void ensureVirtualPortfolioExists(User user) {
        if (portfolioRepository.findByUserId(user.getId()).isEmpty()) {
            VirtualPortfolio portfolio = VirtualPortfolio.builder()
                    .user(user)
                    .initialBalance(DEFAULT_INITIAL_BALANCE.setScale(8, RoundingMode.HALF_UP))
                    .currentBalance(DEFAULT_INITIAL_BALANCE.setScale(8, RoundingMode.HALF_UP))
                    .build();
            portfolioRepository.save(portfolio);
        }
    }

    private record OAuthProfile(String provider, String oauthId, String email) { }
}
