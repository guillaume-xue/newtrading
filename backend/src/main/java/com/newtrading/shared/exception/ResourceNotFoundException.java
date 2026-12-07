package com.newtrading.shared.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception métier levée lorsqu'une ressource demandée est introuvable
 * (statut {@link HttpStatus#NOT_FOUND}, code {@code "RESOURCE_NOT_FOUND"}).
 */
public class ResourceNotFoundException extends BusinessException {

    /**
     * Construit une exception de ressource introuvable avec le message spécifié.
     *
     * @param message description de la ressource manquante
     */
    public ResourceNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND");
    }
}
