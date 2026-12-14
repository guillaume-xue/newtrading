package com.newtrading.marketdata.service;

import com.newtrading.marketdata.client.StockApiClient;
import com.newtrading.marketdata.dto.CandleDto;
import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.marketdata.dto.ScreenerItemDto;
import com.newtrading.marketdata.model.MarketCandle;
import com.newtrading.marketdata.repository.MarketCandleRepository;
import com.newtrading.shared.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

/**
 * Service hybride de cache mémoire, de persistance PostgreSQL et d'accès aux données de marché.
 * <p>
 * Applique une stratégie *read-through* / *cache-aside* avec la base PostgreSQL afin de limiter
 * les appels aux fournisseurs externes, réduire la latence et garantir l'intégrité des prix
 * utilisés lors de l'exécution d'ordres simulés (*paper trading*).
 * </p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MarketDataCacheService {

    private final StockApiClient stockApiClient;
    private final MarketCandleRepository candleRepository;

    /** Indique si la génération de données de repli en mémoire est autorisée lorsque la base est vide et l'API indisponible. */
    @Value("${application.marketdata.fallback.enabled:false}")
    private boolean fallbackEnabled;

    /** Univers de référence des actifs (actions, indices/ETFs et cryptomonnaies) affiché dans le screener. */
    private static final List<ScreenerItemDto> SCREENER_UNIVERSE = List.of(
            // --- TOP 10 ACTIONS ---
            ScreenerItemDto.builder().id("1").name("APPLE INC.").symbol("AAPL").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("2").name("NVIDIA CORP.").symbol("NVDA").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("3").name("MICROSOFT CORP.").symbol("MSFT").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("4").name("AMAZON.COM INC.").symbol("AMZN").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("5").name("ALPHABET INC.").symbol("GOOGL").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("6").name("META PLATFORMS").symbol("META").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("7").name("TESLA INC.").symbol("TSLA").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("8").name("BERKSHIRE HATHAWAY").symbol("BRK.B").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("9").name("BROADCOM INC.").symbol("AVGO").category("ACTIONS").build(),
            ScreenerItemDto.builder().id("10").name("JPMORGAN CHASE").symbol("JPM").category("ACTIONS").build(),

            // --- TOP 10 INDICES & ETFS DE MARCHÉ ---
            ScreenerItemDto.builder().id("11").name("SPDR S&P 500").symbol("SPY").category("INDICES").build(),
            ScreenerItemDto.builder().id("12").name("INVESCO QQQ (NASDAQ)").symbol("QQQ").category("INDICES").build(),
            ScreenerItemDto.builder().id("13").name("SPDR DOW JONES").symbol("DIA").category("INDICES").build(),
            ScreenerItemDto.builder().id("14").name("ISHARES RUSSELL 2000").symbol("IWM").category("INDICES").build(),
            ScreenerItemDto.builder().id("15").name("ISHARES MSCI EMERGING").symbol("EEM").category("INDICES").build(),
            ScreenerItemDto.builder().id("16").name("VANGUARD FTSE EUROPE").symbol("VGK").category("INDICES").build(),
            ScreenerItemDto.builder().id("17").name("ISHARES MSCI JAPAN").symbol("EWJ").category("INDICES").build(),
            ScreenerItemDto.builder().id("18").name("PROSHARES VIX SHORT-TERM").symbol("VIXY").category("INDICES").build(),
            ScreenerItemDto.builder().id("19").name("SPDR GOLD SHARES").symbol("GLD").category("INDICES").build(),
            ScreenerItemDto.builder().id("20").name("ISHARES 20+ YEAR TREASURY").symbol("TLT").category("INDICES").build(),

            // --- TOP 4 CRYPTOS MAJEURES ---
            ScreenerItemDto.builder().id("21").name("BITCOIN").symbol("BTCUSDT").category("CRYPTO").build(),
            ScreenerItemDto.builder().id("22").name("ETHEREUM").symbol("ETHUSDT").category("CRYPTO").build(),
            ScreenerItemDto.builder().id("23").name("SOLANA").symbol("SOLUSDT").category("CRYPTO").build(),
            ScreenerItemDto.builder().id("24").name("BNB").symbol("BNBUSDT").category("CRYPTO").build()
    );

    /**
     * Récupère l'historique journalier complet ({@code 1D}) d'un actif pour l'affichage graphique.
     * <p>
     * Privilégie la base PostgreSQL dès lors que la dernière bougie enregistrée couvre la dernière
     * séance clôturée attendue, évitant ainsi tout appel externe inutile. Si les données sont
     * absentes ou obsolètes, interroge le {@link StockApiClient}, synchronise la base et applique les
     * mécanismes de repli configurés en cas d'indisponibilité externe.
     * </p>
     *
     * @param symbol symbole de l'actif financier (insensible à la casse)
     * @return la liste ordonnée chronologiquement des bougies {@link CandleDto}
     */
    public List<CandleDto> getDailyHistory(String symbol) {
        String cleanSymbol = symbol.toUpperCase().trim();
        log.info("Consultation historique pour {}", cleanSymbol);

        Optional<MarketCandle> latestCandleOpt = candleRepository
                .findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(cleanSymbol, "1D");

        // 1. Contrôle de fraîcheur en base de données
        if (latestCandleOpt.isPresent()) {
            Instant latestTime = latestCandleOpt.get().getOpenTime();
            Instant expectedMarketClose = getExpectedPreviousTradingDayClose();

            if (!latestTime.isBefore(expectedMarketClose)) {
                log.info("Données PostgreSQL à jour pour {} ({}) — aucun appel API externe", cleanSymbol, latestTime);
                List<MarketCandle> existing = candleRepository
                        .findByAssetCodeAndTimeframeOrderByOpenTimeAsc(cleanSymbol, "1D");
                return existing.stream().map(this::toCandleDto).toList();
            }
            log.info("Données en base obsolètes pour {} (Dernière: {}, Requise: {}) — synchronisation API", cleanSymbol, latestTime, expectedMarketClose);
        } else {
            log.info("Base vide pour {} — synchronisation API initiale", cleanSymbol);
        }

        // 2. Appel API UNIQUEMENT si la base était vide ou obsolète
        List<CandleDto> realCandles = null;
        try {
            realCandles = stockApiClient.fetchDailyHistory(cleanSymbol);
        } catch (Exception e) {
            log.warn("Appel API impossible pour {} : {}", cleanSymbol, e.getMessage());
        }

        // 3. Sauvegarde immédiate en base de données
        if (realCandles != null && !realCandles.isEmpty()) {
            persistCandles(cleanSymbol, "1D", realCandles);
            return realCandles;
        }

        // 4. Si l'API échoue mais qu'on a déjà des bougies en base, on sert l'existant sans bloquer
        if (latestCandleOpt.isPresent()) {
            log.warn("API indisponible : utilisation de l'historique existant en base pour {}", cleanSymbol);
            List<MarketCandle> existing = candleRepository
                    .findByAssetCodeAndTimeframeOrderByOpenTimeAsc(cleanSymbol, "1D");
            return existing.stream().map(this::toCandleDto).toList();
        }

        // 5. Cas extrême : base vide ET API inaccessible
        if (!fallbackEnabled) {
            log.warn("Aucune donnée réelle (DB vide et API indisponible) pour {} et fallback désactivé", cleanSymbol);
            return List.of();
        }

        log.warn("Aucune donnée réelle (DB vide et API indisponible) pour {} -> repli mémoire temporaire", cleanSymbol);
        return generateFallbackCandles(cleanSymbol);
    }

    /**
     * Récupère une cotation unitaire pour l'interface utilisateur avec mise en cache dans {@code stockQuote}.
     * <p>
     * Vérifie d'abord la fraîcheur de la dernière bougie journalière en base PostgreSQL, interroge
     * l'API distante si nécessaire, puis retombe sur l'historique en base ou un repli optionnel.
     * </p>
     *
     * @param symbol symbole de l'actif demandé
     * @return la cotation {@link QuoteDto} associée, ou {@code null} si aucune donnée n'est disponible et que le repli est désactivé
     */
    @Cacheable(value = "stockQuote", key = "#symbol.toUpperCase()", sync = true)
    public QuoteDto getQuote(String symbol) {
        String cleanSymbol = symbol.toUpperCase().trim();

        // 1. Vérifie si la base de données possède déjà une cotation à jour
        Optional<MarketCandle> latestOpt = candleRepository
                .findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(cleanSymbol, "1D");

        if (latestOpt.isPresent()) {
            MarketCandle latest = latestOpt.get();
            if (!latest.getOpenTime().isBefore(getExpectedPreviousTradingDayClose())) {
                BigDecimal change = BigDecimal.ZERO;
                BigDecimal changePercent = BigDecimal.ZERO;

                if (latest.getOpenPrice() != null && latest.getOpenPrice().compareTo(BigDecimal.ZERO) > 0) {
                    change = latest.getClosePrice().subtract(latest.getOpenPrice());
                    changePercent = change.divide(latest.getOpenPrice(), 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .setScale(2, RoundingMode.HALF_UP);
                }

                return QuoteDto.builder()
                        .symbol(cleanSymbol)
                        .price(latest.getClosePrice())
                        .change(change)
                        .changePercent(changePercent)
                        .volume(latest.getVolume())
                        .timestamp(latest.getOpenTime())
                        .build();
            }
        }

        // 2. Si la base est obsolète ou vide, interroge l'API distante
        try {
            QuoteDto quote = stockApiClient.fetchQuote(cleanSymbol);
            if (quote != null && quote.getPrice() != null && quote.getPrice().compareTo(BigDecimal.ZERO) > 0) {
                return quote;
            }
        } catch (Exception e) {
            log.warn("Cotation distante indisponible pour {} : {}", cleanSymbol, e.getMessage());
        }

        // 3. Repli sur l'ancienne valeur en base
        if (latestOpt.isPresent()) {
            MarketCandle latest = latestOpt.get();
            BigDecimal change = BigDecimal.ZERO;
            BigDecimal changePercent = BigDecimal.ZERO;

            if (latest.getOpenPrice() != null && latest.getOpenPrice().compareTo(BigDecimal.ZERO) > 0) {
                change = latest.getClosePrice().subtract(latest.getOpenPrice());
                changePercent = change.divide(latest.getOpenPrice(), 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .setScale(2, RoundingMode.HALF_UP);
            }

            return QuoteDto.builder()
                    .symbol(cleanSymbol)
                    .price(latest.getClosePrice())
                    .change(change)
                    .changePercent(changePercent)
                    .volume(latest.getVolume())
                    .timestamp(latest.getOpenTime())
                    .build();
        }

        if (!fallbackEnabled) {
            log.warn("Aucune cotation réelle disponible pour {} et fallback désactivé", cleanSymbol);
            return null;
        }

        return generateFallbackQuote(cleanSymbol);
    }

    /**
     * Agrège les données de marché des actifs de {@link #SCREENER_UNIVERSE} depuis PostgreSQL
     * et met le résultat en cache sous la clé {@code SCREENER_LIST}.
     *
     * @return la liste des {@link ScreenerItemDto} enrichie des derniers cours et variations
     */
    @Cacheable(value = "stockQuote", key = "'SCREENER_LIST'", sync = true)
    public List<ScreenerItemDto> getScreenerData() {
        log.info("Agrégation des données Screener / Heatmap depuis PostgreSQL");

        return SCREENER_UNIVERSE.stream()
                .map(item -> {
                    String symbol = item.getSymbol().toUpperCase();

                    Optional<MarketCandle> latestCandleOpt = candleRepository
                            .findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(symbol, "1D");

                    BigDecimal price = BigDecimal.ZERO;
                    BigDecimal change = BigDecimal.ZERO;
                    BigDecimal changePercent = BigDecimal.ZERO;
                    BigDecimal volume = BigDecimal.ZERO;

                    if (latestCandleOpt.isPresent()) {
                        MarketCandle c = latestCandleOpt.get();
                        price = c.getClosePrice();
                        volume = c.getVolume();

                        if (c.getOpenPrice() != null && c.getOpenPrice().compareTo(BigDecimal.ZERO) > 0) {
                            change = c.getClosePrice().subtract(c.getOpenPrice());
                            changePercent = change.divide(c.getOpenPrice(), 4, RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100))
                                    .setScale(2, RoundingMode.HALF_UP);
                        }
                    } else if (fallbackEnabled) {
                        QuoteDto fallback = generateFallbackQuote(symbol);
                        price = fallback.getPrice();
                        change = fallback.getChange();
                        changePercent = fallback.getChangePercent();
                        volume = fallback.getVolume();
                    } else {
                        log.debug("Aucune bougie en base pour {} et fallback désactivé", symbol);
                    }

                    return ScreenerItemDto.builder()
                            .id(item.getId())
                            .name(item.getName())
                            .symbol(symbol)
                            .category(item.getCategory())
                            .currentPrice(price)
                            .change(change)
                            .changePercent(changePercent)
                            .volume(volume)
                            .build();
                })
                .toList();
    }

    /**
     * Fournit un cours certifié (non simulé) pour l'exécution d'un ordre de *paper trading*.
     * <p>
     * Applique une règle anti-triche stricte : utilise la clôture à jour en base si disponible,
     * interroge sinon l'API distante ou se rabat sur la dernière bougie enregistrée en base,
     * et lève une {@link BusinessException} si aucune donnée réelle n'est accessible.
     * </p>
     *
     * @param symbol symbole de l'actif sur lequel l'ordre est exécuté
     * @return une cotation {@link QuoteDto} certifiée exploitable pour la valorisation de l'ordre
     * @throws BusinessException avec le statut {@link HttpStatus#SERVICE_UNAVAILABLE} ({@code MARKET_DATA_UNAVAILABLE})
     *                           si aucun cours réel n'est disponible
     */
    public QuoteDto getCertifiedQuoteForExecution(String symbol) {
        String cleanSymbol = symbol.toUpperCase().trim();

        Optional<MarketCandle> latestOpt = candleRepository
                .findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(cleanSymbol, "1D");

        // 1. Si la base de données est déjà à jour, validation directe sans appel API
        if (latestOpt.isPresent()) {
            MarketCandle latest = latestOpt.get();
            if (!latest.getOpenTime().isBefore(getExpectedPreviousTradingDayClose())
                    && latest.getClosePrice() != null && latest.getClosePrice().compareTo(BigDecimal.ZERO) > 0) {
                log.info("Ordre validé directement sur le cours PostgreSQL à jour pour {} : {} $", cleanSymbol, latest.getClosePrice());
                return QuoteDto.builder()
                        .symbol(cleanSymbol)
                        .price(latest.getClosePrice())
                        .change(BigDecimal.ZERO)
                        .changePercent(BigDecimal.ZERO)
                        .volume(latest.getVolume())
                        .timestamp(latest.getOpenTime())
                        .build();
            }
        }

        // 2. Si la base est vide ou obsolète, tentative d'appel API distante
        try {
            QuoteDto quote = stockApiClient.fetchQuote(cleanSymbol);
            if (quote != null && quote.getPrice() != null && quote.getPrice().compareTo(BigDecimal.ZERO) > 0) {
                log.info("Ordre validé sur cotation distante pour {} : {} $", cleanSymbol, quote.getPrice());
                return quote;
            }
        } catch (Exception e) {
            log.warn("API distante inaccessible pour valider l'ordre de {} : {}", cleanSymbol, e.getMessage());
        }

        // 3. Repli certifié sur la dernière bougie en base
        if (latestOpt.isPresent()) {
            MarketCandle latest = latestOpt.get();
            if (latest.getClosePrice() != null && latest.getClosePrice().compareTo(BigDecimal.ZERO) > 0) {
                log.info("Ordre validé sur la dernière clôture en base pour {} : {} $ (date: {})",
                        cleanSymbol, latest.getClosePrice(), latest.getOpenTime());
                return QuoteDto.builder()
                        .symbol(cleanSymbol)
                        .price(latest.getClosePrice())
                        .change(BigDecimal.ZERO)
                        .changePercent(BigDecimal.ZERO)
                        .volume(latest.getVolume())
                        .timestamp(latest.getOpenTime())
                        .build();
            }
        }

        // 4. Rejet strict si aucune vraie donnée n'existe nulle part
        throw new BusinessException(
                "Impossible d'exécuter l'ordre : cours certifié indisponible pour " + cleanSymbol,
                HttpStatus.SERVICE_UNAVAILABLE,
                "MARKET_DATA_UNAVAILABLE"
        );
    }

    /**
     * Calcule l'horodatage UTC de référence de la dernière séance clôturée attendue,
     * en ramenant le samedi ou le dimanche au vendredi précédent.
     *
     * @return l'instant UTC correspondant à la dernière journée de cotation attendue
     */
    private Instant getExpectedPreviousTradingDayClose() {
        LocalDate date = LocalDate.now(ZoneOffset.UTC).minusDays(1);

        if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            date = date.minusDays(2);
        } else if (date.getDayOfWeek() == DayOfWeek.SATURDAY) {
            date = date.minusDays(1);
        }

        return date.atStartOfDay(ZoneOffset.UTC).toInstant();
    }

    /**
     * Persiste les bougies absentes en base PostgreSQL pour un actif et une unité de temps donnés.
     * <p>
     * Ignore les horodatages déjà présents afin de respecter l'unicité {@code uq_market_candles_record}
     * et traite les erreurs d'écriture de manière non bloquante.
     * </p>
     *
     * @param assetCode symbole de l'actif
     * @param timeframe unité de temps (ex. {@code "1D"})
     * @param dtos      liste des bougies récupérées
     */
    private void persistCandles(String assetCode, String timeframe, List<CandleDto> dtos) {
        if (dtos == null || dtos.isEmpty()) {
            return;
        }

        try {
            List<MarketCandle> existing = candleRepository
                    .findByAssetCodeAndTimeframeOrderByOpenTimeAsc(assetCode, timeframe);

            Set<Instant> existingTimestamps = existing.stream()
                    .map(MarketCandle::getOpenTime)
                    .collect(Collectors.toSet());

            List<MarketCandle> toSave = dtos.stream()
                    .filter(dto -> dto.getTimestamp() != null && !existingTimestamps.contains(dto.getTimestamp()))
                    .map(dto -> MarketCandle.builder()
                            .assetCode(assetCode)
                            .timeframe(timeframe)
                            .openTime(dto.getTimestamp())
                            .openPrice(dto.getOpen())
                            .highPrice(dto.getHigh())
                            .lowPrice(dto.getLow())
                            .closePrice(dto.getClose())
                            .volume(dto.getVolume())
                            .build())
                    .toList();

            if (!toSave.isEmpty()) {
                candleRepository.saveAll(toSave);
                log.info("{} nouvelles bougies enregistrées pour {}", toSave.size(), assetCode);
            }
        } catch (Exception e) {
            log.error("Échec persistance bougies pour {} (non-bloquant) : {}", assetCode, e.getMessage());
        }
    }

    /**
     * Génère une série temporaire de 61 bougies journalières simulées en mémoire pour un symbole donné.
     *
     * @param symbol symbole de l'actif
     * @return une liste de bougies {@link CandleDto} générées en repli
     */
    private List<CandleDto> generateFallbackCandles(String symbol) {
        List<CandleDto> list = new ArrayList<>();
        Instant now = Instant.now().truncatedTo(ChronoUnit.DAYS);

        BigDecimal base = switch (symbol) {
            case "BTCUSDT" -> new BigDecimal("65000.00");
            case "ETHUSDT" -> new BigDecimal("3500.00");
            case "SOLUSDT" -> new BigDecimal("145.00");
            case "BNBUSDT" -> new BigDecimal("580.00");
            case "SPY"     -> new BigDecimal("580.00");
            case "QQQ"     -> new BigDecimal("495.00");
            case "DIA"     -> new BigDecimal("425.00");
            case "IWM"     -> new BigDecimal("220.00");
            case "EEM"     -> new BigDecimal("44.50");
            case "VGK"     -> new BigDecimal("70.00");
            case "EWJ"     -> new BigDecimal("72.00");
            case "VIXY"    -> new BigDecimal("13.50");
            case "GLD"     -> new BigDecimal("250.00");
            case "TLT"     -> new BigDecimal("93.00");
            case "AAPL"    -> new BigDecimal("230.00");
            case "NVDA"    -> new BigDecimal("140.00");
            case "MSFT"    -> new BigDecimal("430.00");
            case "AMZN"    -> new BigDecimal("190.00");
            case "GOOGL"   -> new BigDecimal("170.00");
            case "META"    -> new BigDecimal("585.00");
            case "TSLA"    -> new BigDecimal("220.00");
            case "BRK.B"   -> new BigDecimal("450.00");
            case "AVGO"    -> new BigDecimal("180.00");
            case "JPM"     -> new BigDecimal("225.00");
            default        -> new BigDecimal("100.00");
        };

        for (int i = 60; i >= 0; i--) {
            Instant day = now.minus(i, ChronoUnit.DAYS);
            double pct = (ThreadLocalRandom.current().nextDouble() - 0.49) * 0.04;
            BigDecimal delta = base.multiply(BigDecimal.valueOf(pct)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal open = base;
            BigDecimal close = open.add(delta).setScale(2, RoundingMode.HALF_UP);
            BigDecimal high = open.max(close).add(base.multiply(BigDecimal.valueOf(0.01))).setScale(2, RoundingMode.HALF_UP);
            BigDecimal low = open.min(close).subtract(base.multiply(BigDecimal.valueOf(0.01))).setScale(2, RoundingMode.HALF_UP);

            list.add(CandleDto.builder()
                    .timestamp(day)
                    .open(open)
                    .high(high)
                    .low(low)
                    .close(close)
                    .volume(BigDecimal.valueOf(ThreadLocalRandom.current().nextInt(50000, 2000000)))
                    .build());

            base = close;
        }
        return list;
    }

    /**
     * Génère une cotation de repli en mémoire à partir d'un prix de référence par symbole.
     *
     * @param symbol symbole de l'actif
     * @return une cotation {@link QuoteDto} de repli
     */
    private QuoteDto generateFallbackQuote(String symbol) {
        BigDecimal price = switch (symbol) {
            case "BTCUSDT" -> new BigDecimal("65000.00");
            case "ETHUSDT" -> new BigDecimal("3500.00");
            case "SOLUSDT" -> new BigDecimal("145.00");
            case "BNBUSDT" -> new BigDecimal("580.00");
            case "SPY"     -> new BigDecimal("580.00");
            case "QQQ"     -> new BigDecimal("495.00");
            case "DIA"     -> new BigDecimal("425.00");
            case "IWM"     -> new BigDecimal("220.00");
            case "EEM"     -> new BigDecimal("44.50");
            case "VGK"     -> new BigDecimal("70.00");
            case "EWJ"     -> new BigDecimal("72.00");
            case "VIXY"    -> new BigDecimal("13.50");
            case "GLD"     -> new BigDecimal("250.00");
            case "TLT"     -> new BigDecimal("93.00");
            case "AAPL"    -> new BigDecimal("230.00");
            case "NVDA"    -> new BigDecimal("140.00");
            case "MSFT"    -> new BigDecimal("430.00");
            case "AMZN"    -> new BigDecimal("190.00");
            case "GOOGL"   -> new BigDecimal("170.00");
            case "META"    -> new BigDecimal("585.00");
            case "TSLA"    -> new BigDecimal("220.00");
            case "BRK.B"   -> new BigDecimal("450.00");
            case "AVGO"    -> new BigDecimal("180.00");
            case "JPM"     -> new BigDecimal("225.00");
            default        -> new BigDecimal("100.00");
        };

        return QuoteDto.builder()
                .symbol(symbol)
                .price(price)
                .change(BigDecimal.ZERO)
                .changePercent(BigDecimal.ZERO)
                .volume(BigDecimal.valueOf(100000))
                .timestamp(Instant.now())
                .build();
    }

    /**
     * Convertit une entité {@link MarketCandle} en {@link CandleDto}.
     *
     * @param c entité bougie persistée en base
     * @return le DTO {@link CandleDto} correspondant
     */
    private CandleDto toCandleDto(MarketCandle c) {
        return CandleDto.builder()
                .timestamp(c.getOpenTime())
                .open(c.getOpenPrice())
                .high(c.getHighPrice())
                .low(c.getLowPrice())
                .close(c.getClosePrice())
                .volume(c.getVolume())
                .build();
    }
}
