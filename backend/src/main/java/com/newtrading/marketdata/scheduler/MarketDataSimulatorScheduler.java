package com.newtrading.marketdata.scheduler;

import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.marketdata.service.PriceBroadcasterService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

/**
 * Planificateur simulant des variations de prix périodiques et les diffusant via {@link PriceBroadcasterService}.
 * <p>
 * Actif uniquement lorsque {@code application.marketdata.simulator.enabled} est explicitement défini à {@code true}.
 * </p>
 */
@Slf4j
@Component
@ConditionalOnProperty(
        name = "application.marketdata.simulator.enabled",
        havingValue = "true",
        matchIfMissing = false
)
public class MarketDataSimulatorScheduler {

    private final PriceBroadcasterService priceBroadcasterService;

    /** Cours simulés courants maintenus en mémoire par symbole. */
    private final Map<String, BigDecimal> currentPrices = new ConcurrentHashMap<>(Map.of(
            "AAPL", new BigDecimal("185.50"),
            "NVDA", new BigDecimal("128.20"),
            "MSFT", new BigDecimal("445.10")
    ));

    /**
     * Initialise le simulateur de cotations avec le service de diffusion.
     *
     * @param priceBroadcasterService service chargé de diffuser les mises à jour de prix
     */
    public MarketDataSimulatorScheduler(PriceBroadcasterService priceBroadcasterService) {
        this.priceBroadcasterService = priceBroadcasterService;
    }

    /**
     * Génère et diffuse périodiquement (toutes les 5 minutes) un tick simulé pour chaque actif suivi,
     * avec une variation aléatoire comprise entre -0,5 % et +0,5 %.
     */
    @Scheduled(fixedRate = 5, timeUnit = TimeUnit.MINUTES)
    public void simulatePriceTicks() {
        currentPrices.forEach((symbol, price) -> {
            // Variation aléatoire de -0.5% à +0.5%
            double deltaPercent = (ThreadLocalRandom.current().nextDouble() - 0.5) / 100.0;
            BigDecimal delta = price.multiply(BigDecimal.valueOf(deltaPercent)).setScale(4, RoundingMode.HALF_UP);
            BigDecimal newPrice = price.add(delta).setScale(2, RoundingMode.HALF_UP);

            currentPrices.put(symbol, newPrice);

            QuoteDto quote = QuoteDto.builder()
                    .symbol(symbol)
                    .price(newPrice)
                    .change(delta)
                    .changePercent(BigDecimal.valueOf(deltaPercent * 100).setScale(2, RoundingMode.HALF_UP))
                    .volume(BigDecimal.valueOf(ThreadLocalRandom.current().nextInt(100, 2500)))
                    .timestamp(Instant.now())
                    .build();

            priceBroadcasterService.broadcastQuote(quote);
        });
    }
}
