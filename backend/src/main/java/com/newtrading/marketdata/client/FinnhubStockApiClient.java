package com.newtrading.marketdata.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.marketdata.dto.CandleDto;
import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.shared.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * Implémentation de {@link StockApiClient} interrogeant l'API externe Finnhub.
 * <p>
 * Activée lorsque {@code application.marketdata.provider} vaut {@code "finnhub"}.
 * Traduit les statuts HTTP {@code 4xx}/{@code 5xx} en {@link BusinessException} et convertit les séries
 * de bougies et cotations Finnhub vers le modèle interne de l'application.
 * </p>
 */
@Component
@ConditionalOnProperty(name = "application.marketdata.provider", havingValue = "finnhub")
public class FinnhubStockApiClient implements StockApiClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;

    /**
     * Initialise le client HTTP Finnhub avec gestionnaire d'erreurs HTTP et timeouts configurés.
     *
     * @param baseUrl        URL de base de l'API Finnhub
     * @param apiKey         jeton d'authentification Finnhub
     * @param connectTimeout délai maximum de connexion en millisecondes
     * @param readTimeout    délai maximum de lecture en millisecondes
     * @param objectMapper   mapper Jackson utilisé pour le décodage JSON
     */
    public FinnhubStockApiClient(
            @Value("${application.marketdata.finnhub.base-url}") String baseUrl,
            @Value("${application.marketdata.finnhub.api-key}") String apiKey,
            @Value("${application.marketdata.finnhub.connect-timeout-ms:5000}") int connectTimeout,
            @Value("${application.marketdata.finnhub.read-timeout-ms:5000}") int readTimeout,
            ObjectMapper objectMapper) {

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(connectTimeout));
        factory.setReadTimeout(Duration.ofMillis(readTimeout));

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .defaultStatusHandler(HttpStatusCode::is4xxClientError, (request, response) -> {
                    if (response.getStatusCode().value() == 429) {
                        throw new BusinessException("Limite de requêtes Finnhub atteinte (Rate Limit)", HttpStatus.TOO_MANY_REQUESTS);
                    }
                    if (response.getStatusCode().value() == 401 || response.getStatusCode().value() == 403) {
                        throw new BusinessException("Clé API Finnhub invalide ou non autorisée", HttpStatus.UNAUTHORIZED);
                    }
                    throw new BusinessException("Erreur client Finnhub : " + response.getStatusCode(), HttpStatus.valueOf(response.getStatusCode().value()));
                })
                .defaultStatusHandler(HttpStatusCode::is5xxServerError, (request, response) -> {
                    throw new BusinessException("Serveur Finnhub indisponible", HttpStatus.BAD_GATEWAY);
                })
                .build();
        this.apiKey = apiKey;
        this.objectMapper = objectMapper;
    }

    /**
     * Récupère l'historique des bougies journalières sur les 365 derniers jours pour un symbole donné.
     *
     * @param symbol symbole boursier de l'actif
     * @return la liste des bougies {@link CandleDto} retournées par Finnhub
     */
    @Override
    public List<CandleDto> fetchDailyHistory(String symbol) {
        long to = Instant.now().getEpochSecond();
        long from = Instant.now().minus(365, ChronoUnit.DAYS).getEpochSecond();

        String response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/stock/candle")
                        .queryParam("symbol", symbol.toUpperCase())
                        .queryParam("resolution", "D")
                        .queryParam("from", from)
                        .queryParam("to", to)
                        .queryParam("token", apiKey)
                        .build())
                .retrieve()
                .body(String.class);

        return parseCandles(response, symbol);
    }

    /**
     * Récupère la cotation instantanée ({@code /quote}) d'un actif sur Finnhub.
     *
     * @param symbol symbole boursier de l'actif
     * @return la cotation {@link QuoteDto} correspondante
     */
    @Override
    public QuoteDto fetchQuote(String symbol) {
        String response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/quote")
                        .queryParam("symbol", symbol.toUpperCase())
                        .queryParam("token", apiKey)
                        .build())
                .retrieve()
                .body(String.class);

        return parseQuote(response, symbol);
    }

    /**
     * Transforme la réponse JSON de bougies Finnhub ({@code t, o, h, l, c, v}) en liste de {@link CandleDto}.
     *
     * @param json   réponse JSON brute
     * @param symbol symbole demandé
     * @return la liste des bougies parsées
     */
    private List<CandleDto> parseCandles(String json, String symbol) {
        try {
            JsonNode root = objectMapper.readTree(json);
            if (root.has("s") && !"ok".equalsIgnoreCase(root.get("s").asText())) {
                throw new BusinessException("Aucune donnée disponible pour : " + symbol, HttpStatus.NOT_FOUND);
            }

            JsonNode timestamps = root.get("t");
            JsonNode opens = root.get("o");
            JsonNode highs = root.get("h");
            JsonNode lows = root.get("l");
            JsonNode closes = root.get("c");
            JsonNode volumes = root.get("v");

            if (timestamps == null || !timestamps.isArray()) {
                throw new BusinessException("Réponse Finnhub invalide", HttpStatus.BAD_GATEWAY);
            }

            List<CandleDto> candles = new ArrayList<>();
            for (int i = 0; i < timestamps.size(); i++) {
                candles.add(CandleDto.builder()
                        .timestamp(Instant.ofEpochSecond(timestamps.get(i).asLong()))
                        .open(new BigDecimal(opens.get(i).asText()))
                        .high(new BigDecimal(highs.get(i).asText()))
                        .low(new BigDecimal(lows.get(i).asText()))
                        .close(new BigDecimal(closes.get(i).asText()))
                        .volume(new BigDecimal(volumes.get(i).asText()))
                        .build());
            }
            return candles;
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            throw new BusinessException("Erreur parsing bougies : " + e.getMessage(), HttpStatus.BAD_GATEWAY);
        }
    }

    /**
     * Transforme la réponse JSON de cotation Finnhub en {@link QuoteDto}.
     *
     * @param json   réponse JSON brute
     * @param symbol symbole demandé
     * @return l'objet {@link QuoteDto} correspondant
     */
    private QuoteDto parseQuote(String json, String symbol) {
        try {
            JsonNode root = objectMapper.readTree(json);
            if (!root.has("c") || !root.has("t")) {
                throw new BusinessException("Réponse Finnhub quote invalide", HttpStatus.BAD_GATEWAY);
            }

            BigDecimal currentPrice = new BigDecimal(root.get("c").asText());
            if (currentPrice.compareTo(BigDecimal.ZERO) == 0 && root.get("t").asLong() == 0) {
                throw new BusinessException("Symbole boursier introuvable : " + symbol, HttpStatus.NOT_FOUND);
            }

            return QuoteDto.builder()
                    .symbol(symbol.toUpperCase())
                    .price(currentPrice)
                    .change(new BigDecimal(root.get("d").asText()))
                    .changePercent(new BigDecimal(root.get("dp").asText()))
                    .volume(BigDecimal.ZERO)
                    .timestamp(Instant.ofEpochSecond(root.get("t").asLong()))
                    .build();
        } catch (BusinessException be) {
            throw be;
        } catch (Exception e) {
            throw new BusinessException("Erreur parsing quote : " + e.getMessage(), HttpStatus.BAD_GATEWAY);
        }
    }
}
