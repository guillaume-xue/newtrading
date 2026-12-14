package com.newtrading.shared.exception;

import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.ratelimiter.RequestNotPermitted;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void handleBusinessException_shouldReturnExpectedProblemDetail() {
        BusinessException ex = new BusinessException("Solde insuffisant", HttpStatus.UNPROCESSABLE_ENTITY, "INSUFFICIENT_FUNDS");

        ProblemDetail problem = handler.handleBusinessException(ex);

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY.value());
        assertThat(problem.getDetail()).isEqualTo("Solde insuffisant");
        assertThat(problem.getProperties()).containsEntry("code", "INSUFFICIENT_FUNDS");
    }

    @Test
    void handleMarketDataUnavailableException_shouldReturnServiceUnavailable() {
        MarketDataUnavailableException ex = new MarketDataUnavailableException("AAPL");

        ProblemDetail problem = handler.handleBusinessException(ex);

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE.value());
        assertThat(problem.getProperties()).containsEntry("code", "MARKET_DATA_UNAVAILABLE");
    }

    @Test
    void handleResourceNotFoundException_shouldReturnNotFound() {
        ResourceNotFoundException ex = new ResourceNotFoundException("Alerte introuvable");

        ProblemDetail problem = handler.handleBusinessException(ex);

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.NOT_FOUND.value());
        assertThat(problem.getProperties()).containsEntry("code", "RESOURCE_NOT_FOUND");
    }

    @Test
    void handleRateLimitException_shouldReturnTooManyRequests() {
        ProblemDetail problem = handler.handleRateLimitException(mock(RequestNotPermitted.class));

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS.value());
        assertThat(problem.getProperties()).containsEntry("code", "RATE_LIMIT_EXCEEDED");
    }

    @Test
    void handleCircuitBreakerException_shouldReturnServiceUnavailable() {
        ProblemDetail problem = handler.handleCircuitBreakerException(mock(CallNotPermittedException.class));

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE.value());
        assertThat(problem.getProperties()).containsEntry("code", "CIRCUIT_BREAKER_OPEN");
    }

    @Test
    void handleValidationException_shouldCollectFieldErrors() {
        Object target = new Object();
        BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(target, "orderRequest");
        bindingResult.addError(new FieldError("orderRequest", "quantity", "doit être positif"));
        MethodArgumentNotValidException ex = new MethodArgumentNotValidException(null, bindingResult);

        ProblemDetail problem = handler.handleValidationException(ex);

        assertThat(problem.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(problem.getProperties()).containsEntry("code", "VALIDATION_FAILED");
        @SuppressWarnings("unchecked")
        Map<String, String> errors = (Map<String, String>) problem.getProperties().get("errors");
        assertThat(errors).containsEntry("quantity", "doit être positif");
    }

    @Test
    void handleAuthenticationAndAccessDeniedAndGenericExceptions_shouldMapStatuses() {
        ProblemDetail authProblem = handler.handleAuthenticationException(new BadCredentialsException("Identifiants invalides"));
        ProblemDetail forbiddenProblem = handler.handleAccessDeniedException(new AccessDeniedException("Refusé"));
        ProblemDetail genericProblem = handler.handleGenericException(new RuntimeException("Boom"));

        assertThat(authProblem.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED.value());
        assertThat(authProblem.getProperties()).containsEntry("code", "UNAUTHORIZED");

        assertThat(forbiddenProblem.getStatus()).isEqualTo(HttpStatus.FORBIDDEN.value());
        assertThat(forbiddenProblem.getProperties()).containsEntry("code", "FORBIDDEN");

        assertThat(genericProblem.getStatus()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR.value());
        assertThat(genericProblem.getProperties()).containsEntry("code", "INTERNAL_SERVER_ERROR");
    }
}
