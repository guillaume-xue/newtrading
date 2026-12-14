package com.newtrading.marketdata.client;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.marketdata.dto.CandleDto;
import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.shared.exception.BusinessException;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.io.OutputStream;
import java.math.BigDecimal;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AlphaVantageStockApiClientTest {

    private HttpServer server;
    private AlphaVantageStockApiClient client;
    private final AtomicReference<String> responseBody = new AtomicReference<>("");

    @BeforeEach
    void setUp() throws IOException {
        server = HttpServer.create(new InetSocketAddress(0), 0);
        server.createContext("/query", exchange -> {
            byte[] bytes = responseBody.get().getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        });
        server.start();

        String baseUrl = "http://localhost:" + server.getAddress().getPort();
        client = new AlphaVantageStockApiClient(baseUrl, "test-key", 2000, 2000, new ObjectMapper());
    }

    @AfterEach
    void tearDown() {
        server.stop(0);
    }

    @Test
    void fetchDailyHistory_shouldParseSortedCandles() {
        responseBody.set("""
                {
                  "Time Series (Daily)": {
                    "2026-10-02": {
                      "1. open": "181.00",
                      "2. high": "184.00",
                      "3. low": "180.50",
                      "4. close": "183.50",
                      "5. volume": "45000000"
                    },
                    "2026-10-01": {
                      "1. open": "179.00",
                      "2. high": "181.50",
                      "3. low": "178.00",
                      "4. close": "181.00",
                      "5. volume": "41000000"
                    }
                  }
                }
                """);

        List<CandleDto> candles = client.fetchDailyHistory("aapl");

        assertThat(candles).hasSize(2);
        assertThat(candles.get(0).getTimestamp())
                .isEqualTo(LocalDate.of(2026, 10, 1).atStartOfDay().toInstant(ZoneOffset.UTC));
        assertThat(candles.get(0).getClose()).isEqualByComparingTo("181.00");
        assertThat(candles.get(1).getTimestamp())
                .isEqualTo(LocalDate.of(2026, 10, 2).atStartOfDay().toInstant(ZoneOffset.UTC));
        assertThat(candles.get(1).getClose()).isEqualByComparingTo("183.50");
    }

    @Test
    void fetchQuote_shouldParseGlobalQuote() {
        responseBody.set("""
                {
                  "Global Quote": {
                    "01. symbol": "AAPL",
                    "05. price": "183.50",
                    "06. volume": "45000000",
                    "07. latest trading day": "2026-10-02",
                    "09. change": "2.50",
                    "10. change percent": "1.38%"
                  }
                }
                """);

        QuoteDto quote = client.fetchQuote("aapl");

        assertThat(quote.getSymbol()).isEqualTo("AAPL");
        assertThat(quote.getPrice()).isEqualByComparingTo("183.50");
        assertThat(quote.getChange()).isEqualByComparingTo("2.50");
        assertThat(quote.getChangePercent()).isEqualByComparingTo("1.38");
        assertThat(quote.getVolume()).isEqualByComparingTo(BigDecimal.valueOf(45000000));
    }

    @Test
    void fetchQuote_shouldThrowTooManyRequestsWhenQuotaReached() {
        responseBody.set("""
                {
                  "Note": "Thank you for using Alpha Vantage! Our standard API rate limit is 25 requests per day."
                }
                """);

        assertThatThrownBy(() -> client.fetchQuote("AAPL"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getStatus())
                .isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
    }

    @Test
    void fetchDailyHistory_shouldThrowBadRequestWhenSymbolIsInvalid() {
        responseBody.set("""
                {
                  "Error Message": "Invalid API call."
                }
                """);

        assertThatThrownBy(() -> client.fetchDailyHistory("INVALID"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getStatus())
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    void fetchQuote_shouldThrowNotFoundWhenGlobalQuoteIsEmpty() {
        responseBody.set("""
                {
                  "Global Quote": {}
                }
                """);

        assertThatThrownBy(() -> client.fetchQuote("UNKNOWN"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getStatus())
                .isEqualTo(HttpStatus.NOT_FOUND);
    }
}
