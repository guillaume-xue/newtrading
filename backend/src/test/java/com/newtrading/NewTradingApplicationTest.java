package com.newtrading;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.web.config.EnableSpringDataWebSupport;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class NewTradingApplicationTest {

    @Test
    void contextLoads_andApplicationAnnotationsAreConfigured() {
        SpringBootApplication springBootApp =
                NewTradingApplication.class.getAnnotation(SpringBootApplication.class);
        EnableSpringDataWebSupport webSupport =
                NewTradingApplication.class.getAnnotation(EnableSpringDataWebSupport.class);

        assertThat(springBootApp).isNotNull();
        assertThat(webSupport).isNotNull();
        assertThat(webSupport.pageSerializationMode())
                .isEqualTo(EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO);
    }
}
