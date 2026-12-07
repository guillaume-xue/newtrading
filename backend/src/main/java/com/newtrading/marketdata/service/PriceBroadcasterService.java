package com.newtrading.marketdata.service;

import com.newtrading.alerts.service.AlertService;
import com.newtrading.marketdata.dto.QuoteDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

/**
 * Service de diffusion des cotations en temps réel via WebSocket STOMP et d'évaluation des alertes.
 * <p>
 * Publie les mises à jour de prix sur le topic {@code /topic/market/{SYMBOLE}} puis délègue
 * l'évaluation des seuils d'alerte à {@link AlertService}.
 * </p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PriceBroadcasterService {

    private final SimpMessagingTemplate messagingTemplate;
    private final AlertService alertService;

    /**
     * Diffuse une cotation sur le canal STOMP dédié à l'actif et déclenche l'évaluation
     * des alertes de prix actives associées.
     *
     * @param quote cotation à diffuser (ignorée si {@code null} ou sans symbole)
     */
    public void broadcastQuote(QuoteDto quote) {
        if (quote == null || quote.getSymbol() == null) {
            log.warn("Tentative d'envoi d'un QuoteDto null ou sans symbole");
            return;
        }
        String destination = "/topic/market/" + quote.getSymbol().toUpperCase();
        log.info("Envoi cotation sur {} : {}", destination, quote.getPrice());
        messagingTemplate.convertAndSend(destination, quote);

        // Évaluation instantanée des alertes
        alertService.evaluateQuote(quote);
    }

}
