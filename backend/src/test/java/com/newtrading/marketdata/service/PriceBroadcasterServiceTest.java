package com.newtrading.marketdata.service;

import com.newtrading.alerts.service.AlertService;
import com.newtrading.marketdata.dto.QuoteDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.math.BigDecimal;
import java.time.Instant;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class PriceBroadcasterServiceTest {

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @Mock
    private AlertService alertService;

    @InjectMocks
    private PriceBroadcasterService priceBroadcasterService;

    @Test
    void broadcastQuote_shouldSendToUppercaseTopicAndEvaluateAlerts() {
        QuoteDto quote = QuoteDto.builder()
                .symbol("aapl")
                .price(new BigDecimal("195.25"))
                .change(new BigDecimal("2.25"))
                .changePercent(new BigDecimal("1.17"))
                .volume(BigDecimal.valueOf(1500))
                .timestamp(Instant.now())
                .build();

        priceBroadcasterService.broadcastQuote(quote);

        verify(messagingTemplate).convertAndSend("/topic/market/AAPL", quote);
        verify(alertService).evaluateQuote(quote);
    }

    @Test
    void broadcastQuote_shouldIgnoreNullQuote() {
        priceBroadcasterService.broadcastQuote(null);

        verifyNoInteractions(messagingTemplate, alertService);
    }

    @Test
    void broadcastQuote_shouldIgnoreQuoteWithoutSymbol() {
        QuoteDto quote = QuoteDto.builder()
                .price(new BigDecimal("195.25"))
                .build();

        priceBroadcasterService.broadcastQuote(quote);

        verifyNoInteractions(messagingTemplate, alertService);
    }
}
