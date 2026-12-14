package com.newtrading.shared.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception métier levée lorsqu'aucun cours certifié n'est disponible pour un actif donné
 * (statut {@link HttpStatus#SERVICE_UNAVAILABLE}, code {@code "MARKET_DATA_UNAVAILABLE"}).
 */
public class MarketDataUnavailableException extends BusinessException {

    /**
     * Construit une exception indiquant l'indisponibilité du cours certifié pour le symbole spécifié.
     *
     * @param symbol symbole de l'actif financier concerné
     */
    public MarketDataUnavailableException(String symbol) {
        super("Cours certifié indisponible pour l'actif : " + symbol, HttpStatus.SERVICE_UNAVAILABLE, "MARKET_DATA_UNAVAILABLE");
    }
}
