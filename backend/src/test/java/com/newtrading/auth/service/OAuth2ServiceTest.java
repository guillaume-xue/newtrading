package com.newtrading.auth.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class OAuth2ServiceTest {

    @Test
    void instantiate_shouldCreateServiceInstance() {
        OAuth2Service service = new OAuth2Service();

        assertThat(service).isNotNull();
    }
}
