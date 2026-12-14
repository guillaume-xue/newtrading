package com.newtrading.notifications.push;

import org.junit.jupiter.api.Test;
import org.springframework.scheduling.annotation.Async;

import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;

class FcmPushServiceTest {

    private final FcmPushService service = new FcmPushService();

    @Test
    void sendPriceAlertPush_shouldExecuteWithoutThrowing() {
        UUID userId = UUID.randomUUID();

        assertThatNoException().isThrownBy(() -> service.sendPriceAlertPush(
                userId,
                "NVDA",
                new BigDecimal("130.00"),
                new BigDecimal("131.25")
        ));
    }

    @Test
    void sendPriceAlertPush_shouldBeAnnotatedWithAsync() throws NoSuchMethodException {
        Method method = FcmPushService.class.getMethod(
                "sendPriceAlertPush",
                UUID.class,
                String.class,
                BigDecimal.class,
                BigDecimal.class
        );

        assertThat(method.isAnnotationPresent(Async.class)).isTrue();
    }
}
