package com.newtrading.shared.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class JwtTokenProviderTest {

    private static final String SECRET = "my-super-secret-key-for-testing-jwt-token-provider-256-bits";

    private JwtTokenProvider tokenProvider;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider(SECRET, 3_600_000L);
    }

    @Test
    void generateAndParseToken_shouldPreserveUserIdAndEmail() {
        UUID userId = UUID.randomUUID();
        String email = "trader@newtrading.app";

        String token = tokenProvider.generateToken(userId, email);

        assertThat(token).isNotBlank();
        assertThat(tokenProvider.validateToken(token)).isTrue();
        assertThat(tokenProvider.getUserIdFromToken(token)).isEqualTo(userId);
        assertThat(tokenProvider.getEmailFromToken(token)).isEqualTo(email);
    }

    @Test
    void validateToken_shouldReturnFalseForMalformedOrTamperedToken() {
        assertThat(tokenProvider.validateToken("not-a-jwt")).isFalse();
        assertThat(tokenProvider.validateToken("")).isFalse();
        assertThat(tokenProvider.validateToken(null)).isFalse();
    }

    @Test
    void validateToken_shouldReturnFalseWhenExpired() {
        JwtTokenProvider expiredProvider = new JwtTokenProvider(SECRET, -1000L);
        String expiredToken = expiredProvider.generateToken(UUID.randomUUID(), "expired@newtrading.app");

        assertThat(tokenProvider.validateToken(expiredToken)).isFalse();
    }
}
