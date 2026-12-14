package com.newtrading.auth.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.auth.dto.AuthResponse;
import com.newtrading.auth.dto.OAuth2LoginRequest;
import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.portfolio.model.VirtualPortfolio;
import com.newtrading.portfolio.repository.VirtualPortfolioRepository;
import com.newtrading.shared.exception.BusinessException;
import com.newtrading.shared.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OAuth2ServiceTest {

    private static final String GOOGLE_CLIENT_ID = "google-client-123";
    private static final String APPLE_CLIENT_ID = "com.newtrading.app";

    @Mock
    private UserRepository userRepository;

    @Mock
    private VirtualPortfolioRepository portfolioRepository;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @Mock
    private RestClient restClient;

    @Mock
    private RestClient.RequestHeadersUriSpec requestHeadersUriSpec;

    @Mock
    private RestClient.ResponseSpec responseSpec;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private OAuth2Service oAuth2Service;
    private KeyPair appleKeyPair;

    @BeforeEach
    void setUp() throws Exception {
        KeyPairGenerator keyGen = KeyPairGenerator.getInstance("RSA");
        keyGen.initialize(2048);
        appleKeyPair = keyGen.generateKeyPair();

        oAuth2Service = new OAuth2Service(
                userRepository,
                portfolioRepository,
                jwtTokenProvider,
                objectMapper,
                restClient,
                GOOGLE_CLIENT_ID,
                APPLE_CLIENT_ID
        );
    }

    @Test
    void authenticate_shouldCreateUserAndPortfolioForNewGoogleUser() {
        UUID generatedUserId = UUID.randomUUID();
        String googleJson = """
                {
                  "aud": "%s",
                  "sub": "google-sub-999",
                  "email": "Trader.Test@Example.com",
                  "email_verified": "true"
                }
                """.formatted(GOOGLE_CLIENT_ID);

        mockRestClientGet(googleJson);
        when(userRepository.findByEmail("trader.test@example.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(generatedUserId);
            return u;
        });
        when(portfolioRepository.findByUserId(generatedUserId)).thenReturn(Optional.empty());
        when(jwtTokenProvider.generateToken(generatedUserId, "trader.test@example.com")).thenReturn("jwt-token-123");

        OAuth2LoginRequest request = OAuth2LoginRequest.builder()
                .provider("GOOGLE")
                .token("valid-google-id-token")
                .build();

        AuthResponse response = oAuth2Service.authenticate(request);

        assertEquals("jwt-token-123", response.accessToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals(generatedUserId, response.userId());
        assertEquals("trader.test@example.com", response.email());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals("GOOGLE", userCaptor.getValue().getAuthProvider());
        assertEquals("GOOGLE:google-sub-999", userCaptor.getValue().getOauthId());
        assertNull(userCaptor.getValue().getPasswordHash());

        ArgumentCaptor<VirtualPortfolio> portfolioCaptor = ArgumentCaptor.forClass(VirtualPortfolio.class);
        verify(portfolioRepository).save(portfolioCaptor.capture());
        assertEquals(new BigDecimal("100000.00000000"), portfolioCaptor.getValue().getInitialBalance());
        assertEquals(new BigDecimal("100000.00000000"), portfolioCaptor.getValue().getCurrentBalance());
    }

    @Test
    void authenticate_shouldLinkExistingLocalAccountWithoutRecreatingPortfolio() {
        UUID existingUserId = UUID.randomUUID();
        User existingUser = User.builder()
                .id(existingUserId)
                .email("user@example.com")
                .passwordHash("hashed")
                .authProvider("LOCAL")
                .oauthId(null)
                .build();

        String googleJson = """
                {
                  "aud": "%s",
                  "sub": "google-sub-42",
                  "email": "user@example.com",
                  "email_verified": "true"
                }
                """.formatted(GOOGLE_CLIENT_ID);

        mockRestClientGet(googleJson);
        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(portfolioRepository.findByUserId(existingUserId)).thenReturn(Optional.of(new VirtualPortfolio()));
        when(jwtTokenProvider.generateToken(existingUserId, "user@example.com")).thenReturn("jwt-linked");

        OAuth2LoginRequest request = new OAuth2LoginRequest("google", "token");
        AuthResponse response = oAuth2Service.authenticate(request);

        assertEquals("jwt-linked", response.accessToken());
        assertEquals("GOOGLE", existingUser.getAuthProvider());
        assertEquals("GOOGLE:google-sub-42", existingUser.getOauthId());
        verify(portfolioRepository, never()).save(any());
    }

    @Test
    void authenticate_shouldRejectUnverifiedGoogleEmail() {
        String googleJson = """
                {
                  "aud": "%s",
                  "sub": "google-sub-1",
                  "email": "unverified@example.com",
                  "email_verified": "false"
                }
                """.formatted(GOOGLE_CLIENT_ID);

        mockRestClientGet(googleJson);

        OAuth2LoginRequest request = new OAuth2LoginRequest("GOOGLE", "token");
        BusinessException ex = assertThrows(BusinessException.class, () -> oAuth2Service.authenticate(request));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        assertEquals("INVALID_OAUTH_TOKEN", ex.getErrorCode());
    }

    @Test
    void authenticate_shouldSucceedForValidAppleToken() throws Exception {
        UUID userId = UUID.randomUUID();
        String kid = "apple-key-1";
        String appleJwt = createSignedAppleJwt(
                kid,
                "https://appleid.apple.com",
                APPLE_CLIENT_ID,
                "apple-user-777",
                "apple.user@privaterelay.appleid.com",
                Instant.now().plusSeconds(3600).getEpochSecond(),
                (RSAPrivateKey) appleKeyPair.getPrivate()
        );

        String jwksJson = buildAppleJwksJson(kid, (RSAPublicKey) appleKeyPair.getPublic());
        mockRestClientGet(jwksJson);

        when(userRepository.findByEmail("apple.user@privaterelay.appleid.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(userId);
            return u;
        });
        when(portfolioRepository.findByUserId(userId)).thenReturn(Optional.empty());
        when(jwtTokenProvider.generateToken(userId, "apple.user@privaterelay.appleid.com")).thenReturn("apple-jwt");

        OAuth2LoginRequest request = new OAuth2LoginRequest("APPLE", appleJwt);
        AuthResponse response = oAuth2Service.authenticate(request);

        assertEquals("apple-jwt", response.accessToken());
        assertEquals(userId, response.userId());
        assertEquals("apple.user@privaterelay.appleid.com", response.email());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals("APPLE", userCaptor.getValue().getAuthProvider());
        assertEquals("APPLE:apple-user-777", userCaptor.getValue().getOauthId());
    }

    @Test
    void authenticate_shouldRejectExpiredAppleToken() throws Exception {
        String kid = "apple-key-1";
        String expiredJwt = createSignedAppleJwt(
                kid,
                "https://appleid.apple.com",
                APPLE_CLIENT_ID,
                "apple-user-777",
                "apple.user@example.com",
                Instant.now().minusSeconds(60).getEpochSecond(),
                (RSAPrivateKey) appleKeyPair.getPrivate()
        );

        String jwksJson = buildAppleJwksJson(kid, (RSAPublicKey) appleKeyPair.getPublic());
        mockRestClientGet(jwksJson);

        OAuth2LoginRequest request = new OAuth2LoginRequest("APPLE", expiredJwt);
        BusinessException ex = assertThrows(BusinessException.class, () -> oAuth2Service.authenticate(request));

        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
        assertEquals("INVALID_OAUTH_TOKEN", ex.getErrorCode());
    }

    @Test
    void authenticate_shouldRejectUnsupportedProvider() {
        OAuth2LoginRequest request = new OAuth2LoginRequest("GITHUB", "some-token");
        BusinessException ex = assertThrows(BusinessException.class, () -> oAuth2Service.authenticate(request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("UNSUPPORTED_OAUTH_PROVIDER", ex.getErrorCode());
    }

    @SuppressWarnings("unchecked")
    private void mockRestClientGet(String responseBody) {
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        lenient().when(requestHeadersUriSpec.uri(any(Function.class))).thenReturn(requestHeadersUriSpec);
        lenient().when(requestHeadersUriSpec.uri(any(String.class))).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.body(String.class)).thenReturn(responseBody);
    }

    private String createSignedAppleJwt(
            String kid,
            String iss,
            String aud,
            String sub,
            String email,
            long expEpochSeconds,
            RSAPrivateKey privateKey
    ) throws Exception {
        Base64.Encoder encoder = Base64.getUrlEncoder().withoutPadding();
        String headerJson = objectMapper.writeValueAsString(Map.of("alg", "RS256", "kid", kid));
        String payloadJson = objectMapper.writeValueAsString(Map.of(
                "iss", iss,
                "aud", aud,
                "sub", sub,
                "email", email,
                "exp", expEpochSeconds
        ));

        String signingInput = encoder.encodeToString(headerJson.getBytes(StandardCharsets.UTF_8))
                + "."
                + encoder.encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));

        Signature signer = Signature.getInstance("SHA256withRSA");
        signer.initSign(privateKey);
        signer.update(signingInput.getBytes(StandardCharsets.US_ASCII));
        String signature = encoder.encodeToString(signer.sign());

        return signingInput + "." + signature;
    }

    private String buildAppleJwksJson(String kid, RSAPublicKey publicKey) throws Exception {
        Base64.Encoder encoder = Base64.getUrlEncoder().withoutPadding();
        byte[] nBytes = unsignedBigEndianBytes(publicKey.getModulus());
        byte[] eBytes = unsignedBigEndianBytes(publicKey.getPublicExponent());

        Map<String, Object> jwk = Map.of(
                "kty", "RSA",
                "kid", kid,
                "alg", "RS256",
                "use", "sig",
                "n", encoder.encodeToString(nBytes),
                "e", encoder.encodeToString(eBytes)
        );
        return objectMapper.writeValueAsString(Map.of("keys", List.of(jwk)));
    }

    private byte[] unsignedBigEndianBytes(java.math.BigInteger value) {
        byte[] bytes = value.toByteArray();
        if (bytes.length > 1 && bytes[0] == 0) {
            byte[] trimmed = new byte[bytes.length - 1];
            System.arraycopy(bytes, 1, trimmed, 0, trimmed.length);
            return trimmed;
        }
        return bytes;
    }
}
