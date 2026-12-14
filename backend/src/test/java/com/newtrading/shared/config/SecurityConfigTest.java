package com.newtrading.shared.config;

import com.newtrading.shared.security.JwtAuthenticationFilter;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class SecurityConfigTest {

    private final SecurityConfig securityConfig = new SecurityConfig(mock(JwtAuthenticationFilter.class));

    @Test
    void passwordEncoder_shouldEncodeAndMatchPasswordsWithBcrypt() {
        PasswordEncoder encoder = securityConfig.passwordEncoder();

        String raw = "S3cr3tPass!2026";
        String hash = encoder.encode(raw);

        assertThat(hash).startsWith("$2a$").hasSize(60);
        assertThat(encoder.matches(raw, hash)).isTrue();
        assertThat(encoder.matches("WrongPassword", hash)).isFalse();
    }

    @Test
    void corsConfigurationSource_shouldAllowLocalWebOriginsAndCredentials() {
        CorsConfigurationSource source = securityConfig.corsConfigurationSource();
        CorsConfiguration cors = source.getCorsConfiguration(new MockHttpServletRequest("GET", "/api/v1/market/AAPL"));

        assertThat(cors).isNotNull();
        assertThat(cors.getAllowedOrigins())
                .containsExactlyInAnyOrder("http://localhost:3000", "http://127.0.0.1:3000");
        assertThat(cors.getAllowCredentials()).isTrue();
        assertThat(cors.getAllowedMethods()).contains("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH");
        assertThat(cors.getExposedHeaders()).contains("Authorization");
    }
}
