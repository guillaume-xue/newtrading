package com.newtrading.marketdata.controller;

import com.newtrading.marketdata.dto.CandleDto;
import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.marketdata.dto.ScreenerItemDto;
import com.newtrading.marketdata.service.MarketDataCacheService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Contrôleur REST exposant les données de marché (historiques de bougies, cotations et screener).
 * <p>
 * Délègue la récupération et la mise en cache des données à {@link MarketDataCacheService}.
 * </p>
 */
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
@RestController
@RequestMapping("/api/v1/market")
@RequiredArgsConstructor
public class MarketDataController {

    private final MarketDataCacheService marketDataCacheService;

    /**
     * Récupère l'historique journalier des bougies (OHLCV) pour un symbole d'actif.
     *
     * @param symbol symbole de l'actif (ex. {@code AAPL}, {@code BTCUSDT})
     * @return une réponse HTTP {@code 200 OK} contenant la liste des {@link CandleDto}
     */
    @GetMapping("/history/{symbol}")
    public ResponseEntity<List<CandleDto>> getHistory(@PathVariable String symbol) {
        return ResponseEntity.ok(marketDataCacheService.getDailyHistory(symbol));
    }

    /**
     * Récupère la cotation courante d'un actif donné.
     *
     * @param symbol symbole de l'actif
     * @return une réponse HTTP {@code 200 OK} contenant la cotation {@link QuoteDto}
     */
    @GetMapping("/quote/{symbol}")
    public ResponseEntity<QuoteDto> getQuote(@PathVariable String symbol) {
        return ResponseEntity.ok(marketDataCacheService.getQuote(symbol));
    }

    /**
     * Récupère la liste consolidée des instruments disponibles pour le screener de marché.
     *
     * @return une réponse HTTP {@code 200 OK} contenant la liste des {@link ScreenerItemDto}
     */
    @GetMapping("/screener")
    public ResponseEntity<List<ScreenerItemDto>> getScreener() {
        return ResponseEntity.ok(marketDataCacheService.getScreenerData());
    }
}
