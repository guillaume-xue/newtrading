package com.newtrading.shared.exception;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.ratelimiter.RequestNotPermitted;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.net.URI;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Gestionnaire global des exceptions REST interceptant les erreurs applicatives, de validation,
 * de résilience et de sécurité pour les formater sous forme de réponses RFC 7807 ({@link ProblemDetail}).
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Formate une {@link BusinessException} selon son statut HTTP et son code d'erreur métier.
     *
     * @param ex exception métier levée durant le traitement
     * @return un {@link ProblemDetail} décrivant l'erreur métier
     */
    @ExceptionHandler(BusinessException.class)
    public ProblemDetail handleBusinessException(BusinessException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.getStatus(), ex.getMessage());
        problem.setTitle("Erreur Métier");
        problem.setType(URI.create("urn:problem-type:business-error"));
        problem.setProperty("code", ex.getErrorCode());
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Intercepte le dépassement du limiteur de débit Resilience4j et retourne une réponse {@code 429 Too Many Requests}.
     *
     * @param ex exception déclenchée lorsque la requête n'est pas autorisée par le rate limiter
     * @return un {@link ProblemDetail} de type {@code RATE_LIMIT_EXCEEDED}
     */
    @ExceptionHandler(RequestNotPermitted.class)
    public ProblemDetail handleRateLimitException(RequestNotPermitted ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.TOO_MANY_REQUESTS,
                "Le quota de requêtes vers le fournisseur de données de marché a été atteint. Veuillez patienter quelques instants."
        );
        problem.setTitle("Trop de Requêtes");
        problem.setType(URI.create("urn:problem-type:rate-limit-exceeded"));
        problem.setProperty("code", "RATE_LIMIT_EXCEEDED");
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Intercepte l'ouverture d'un coupe-circuit (Circuit Breaker) Resilience4j et retourne {@code 503 Service Unavailable}.
     *
     * @param ex exception levée lorsqu'un appel est bloqué par un circuit ouvert
     * @return un {@link ProblemDetail} de type {@code CIRCUIT_BREAKER_OPEN}
     */
    @ExceptionHandler(CallNotPermittedException.class)
    public ProblemDetail handleCircuitBreakerException(CallNotPermittedException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Le service tiers de cotation est temporairement suspendu suite à des erreurs répétées."
        );
        problem.setTitle("Service Indisponible");
        problem.setType(URI.create("urn:problem-type:circuit-breaker-open"));
        problem.setProperty("code", "CIRCUIT_BREAKER_OPEN");
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Intercepte les erreurs de validation Bean Validation sur les corps de requête ({@code 400 Bad Request})
     * et agrège les messages d'erreur par champ.
     *
     * @param ex exception de validation des arguments de méthode
     * @return un {@link ProblemDetail} contenant la map des erreurs par champ
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidationException(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Données de formulaire invalides");
        problem.setTitle("Erreur de Validation");
        problem.setType(URI.create("urn:problem-type:validation-error"));

        Map<String, String> errors = new HashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            errors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        problem.setProperty("code", "VALIDATION_FAILED");
        problem.setProperty("errors", errors);
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Intercepte les échecs d'authentification Spring Security et retourne une réponse {@code 401 Unauthorized}.
     *
     * @param ex exception d'authentification
     * @return un {@link ProblemDetail} de type {@code UNAUTHORIZED}
     */
    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail handleAuthenticationException(AuthenticationException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, ex.getMessage());
        problem.setTitle("Erreur d'Authentification");
        problem.setType(URI.create("urn:problem-type:unauthorized"));
        problem.setProperty("code", "UNAUTHORIZED");
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Intercepte les refus d'autorisation (accès interdit) et retourne une réponse {@code 403 Forbidden}.
     *
     * @param ex exception d'accès refusé
     * @return un {@link ProblemDetail} de type {@code FORBIDDEN}
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail handleAccessDeniedException(AccessDeniedException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, "Accès interdit");
        problem.setTitle("Accès Interdit");
        problem.setType(URI.create("urn:problem-type:forbidden"));
        problem.setProperty("code", "FORBIDDEN");
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }

    /**
     * Filet de sécurité capturant toute exception non gérée spécifiquement et retournant
     * une réponse générique {@code 500 Internal Server Error}.
     *
     * @param ex exception inattendue levée lors du traitement d'une requête
     * @return un {@link ProblemDetail} de type {@code INTERNAL_SERVER_ERROR}
     */
    @ExceptionHandler(Exception.class)
    public ProblemDetail handleGenericException(Exception ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Une erreur inattendue est survenue");
        problem.setTitle("Erreur Interne");
        problem.setType(URI.create("urn:problem-type:internal-server-error"));
        problem.setProperty("code", "INTERNAL_SERVER_ERROR");
        problem.setProperty("timestamp", Instant.now());
        return problem;
    }
}
