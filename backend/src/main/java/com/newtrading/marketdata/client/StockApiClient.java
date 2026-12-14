package com.newtrading.marketdata.client;

import com.newtrading.marketdata.dto.CandleDto;
import com.newtrading.marketdata.dto.QuoteDto;

import java.util.List;

/**
 * Contrat d'accès aux fournisseurs externes de données de marché boursières et financières.
 * <p>
 * Permet d'abstraire les différents fournisseurs (ex. Polygon, Alpha Vantage, Finnhub)
 * pour la récupération des historiques de bougies et des cotations.
 * </p>
 */
public interface StockApiClient {

    /**
     * Récupère l'historique des bougies journalières (OHLCV) pour un symbole donné.
     *
     * @param symbol symbole de l'actif financier
     * @return la liste des bougies {@link CandleDto}
     */
    List<CandleDto> fetchDailyHistory(String symbol);

    /**
     * Récupère la cotation courante ou de référence pour un symbole donné.
     *
     * @param symbol symbole de l'actif financier
     * @return la cotation {@link QuoteDto} associée
     */
    QuoteDto fetchQuote(String symbol);
}
