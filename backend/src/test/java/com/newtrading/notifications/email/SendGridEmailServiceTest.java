package com.newtrading.notifications.email;

import org.junit.jupiter.api.Test;
import org.springframework.scheduling.annotation.Async;

import java.lang.reflect.Method;
import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatNoException;

class SendGridEmailServiceTest {

    private final SendGridEmailService service = new SendGridEmailService();

    @Test
    void sendPriceAlertEmail_shouldExecuteWithoutThrowing() {
        assertThatNoException().isThrownBy(() -> service.sendPriceAlertEmail(
                "trader@newtrading.app",
                "AAPL",
                new BigDecimal("200.00"),
                new BigDecimal("201.50"),
                "ABOVE"
        ));
    }

    @Test
    void sendPriceAlertEmail_shouldBeAnnotatedWithAsync() throws NoSuchMethodException {
        Method method = SendGridEmailService.class.getMethod(
                "sendPriceAlertEmail",
                String.class,
                String.class,
                BigDecimal.class,
                BigDecimal.class,
                String.class
        );

        assertThat(method.isAnnotationPresent(Async.class)).isTrue();
    }
}
