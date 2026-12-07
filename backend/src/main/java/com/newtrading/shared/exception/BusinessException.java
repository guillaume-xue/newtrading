package com.newtrading.shared.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception métier non contrôlée transportant un statut HTTP et un code d'erreur applicatif
 * pour une gestion centralisée via {@link GlobalExceptionHandler}.
 */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;

    /**
     * Crée une exception métier avec le statut {@link HttpStatus#BAD_REQUEST} et le code {@code "BUSINESS_ERROR"}.
     *
     * @param message message descriptif de l'erreur métier
     */
    public BusinessException(String message) {
        super(message);
        this.status = HttpStatus.BAD_REQUEST;
        this.errorCode = "BUSINESS_ERROR";
    }

    /**
     * Crée une exception métier avec un statut HTTP spécifique et le code {@code "BUSINESS_ERROR"}.
     *
     * @param message message descriptif de l'erreur métier
     * @param status  statut HTTP associé à l'erreur
     */
    public BusinessException(String message, HttpStatus status) {
        super(message);
        this.status = status;
        this.errorCode = "BUSINESS_ERROR";
    }

    /**
     * Crée une exception métier complète avec statut HTTP et code d'erreur fonctionnel personnalisé.
     *
     * @param message   message descriptif de l'erreur métier
     * @param status    statut HTTP associé à l'erreur
     * @param errorCode code technique ou fonctionnel identifiant le type d'erreur
     */
    public BusinessException(String message, HttpStatus status, String errorCode) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }

    /**
     * Retourne le statut HTTP associé à cette erreur métier.
     *
     * @return le {@link HttpStatus} correspondant
     */
    public HttpStatus getStatus() {
        return status;
    }

    /**
     * Retourne le code d'erreur applicatif associé à cette exception.
     *
     * @return le code d'erreur
     */
    public String getErrorCode() {
        return errorCode;
    }
}
