package com.newtrading.marketdata.scheduler;

import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.marketdata.service.PriceBroadcasterService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class MarketDataSimulatorSchedulerTest {

    @Mock
    private PriceBroadcasterService priceBroadcasterService;

    @InjectMocks
    private MarketDataSimulatorScheduler scheduler;

    @Test
    void simulatePriceTicks_shouldBroadcastQuotesForAllConfiguredSymbols() {
        scheduler.simulatePriceTicks();

        ArgumentCaptor<QuoteDto> captor = ArgumentCaptor.forClass(QuoteDto.class);
        verify(priceBroadcasterService, times(3)).broadcastQuote(captor.capture());

        List<QuoteDto> broadcasted = captor.getAllValues();
        Set<String> symbols = broadcasted.stream()
                .map(QuoteDto::getSymbol)
                .collect(Collectors.toSet());

        assertThat(symbols).containsExactlyInAnyOrder("AAPL", "NVDA", "MSFT");
        assertThat(broadcasted).allSatisfy(quote -> {
            assertThat(quote.getPrice()).isPositive();
            assertThat(quote.getTimestamp()).isNotNull();
        });
    }

    @Test
    void condition_shouldBeDisabledByDefaultWhenPropertyIsMissingOrFalse() {
        ApplicationContextRunner contextRunner = new ApplicationContextRunner()
                .withConfiguration(AutoConfigurations.of())
                .withUserConfiguration(TestSchedulerConfig.class);

        contextRunner.run(context -> assertThat(context).doesNotHaveBean(MarketDataSimulatorScheduler.class));

        contextRunner
                .withPropertyValues("application.marketdata.simulator.enabled=false")
                .run(context -> assertThat(context).doesNotHaveBean(MarketDataSimulatorScheduler.class));

        contextRunner
                .withPropertyValues("application.marketdata.simulator.enabled=true")
                .run(context -> assertThat(context).hasSingleBean(MarketDataSimulatorScheduler.class));
    }

    @Configuration(proxyBeanMethods = false)
    static class TestSchedulerConfig {

        @Bean
        PriceBroadcasterService priceBroadcasterService() {
            return mock(PriceBroadcasterService.class);
        }

        @Bean
        @ConditionalOnProperty(
                name = "application.marketdata.simulator.enabled",
                havingValue = "true",
                matchIfMissing = false
        )
        MarketDataSimulatorScheduler marketDataSimulatorScheduler(PriceBroadcasterService broadcaster) {
            return new MarketDataSimulatorScheduler(broadcaster);
        }
    }
}
