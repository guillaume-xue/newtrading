package com.newtrading.alerts.controller;

import com.newtrading.alerts.dto.AlertDto;
import com.newtrading.alerts.dto.CreateAlertRequest;
import com.newtrading.alerts.service.AlertService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST exposant les endpoints de gestion des alertes de prix personnalisées.
 * <p>
 * Permet à l'utilisateur authentifié de créer, consulter et supprimer ses alertes
 * associées à des actifs financiers (ex. {@code AAPL}, {@code NVDA}).
 * Tous les endpoints sont sécurisés et extraient l'identifiant utilisateur depuis le contexte
 * d'authentification JWT.
 * </p>
 */
@RestController
@RequestMapping("/api/v1/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    /**
     * Crée une nouvelle alerte de prix pour l'utilisateur authentifié.
     *
     * @param authentication contexte de sécurité contenant l'identifiant ({@link UUID}) de l'utilisateur connecté
     * @param request        payload validé définissant l'actif, le prix cible, la condition et le canal de notification
     * @return une réponse HTTP {@code 201 Created} contenant la représentation {@link AlertDto} de l'alerte créée
     */
    @PostMapping
    public ResponseEntity<AlertDto> createAlert(
            Authentication authentication,
            @Valid @RequestBody CreateAlertRequest request
    ) {
        UUID userId = UUID.fromString(authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(alertService.createAlert(userId, request));
    }

    /**
     * Récupère l'ensemble des alertes (actives et déclenchées) appartenant à l'utilisateur authentifié.
     *
     * @param authentication contexte de sécurité contenant l'identifiant ({@link UUID}) de l'utilisateur connecté
     * @return une réponse HTTP {@code 200 OK} contenant la liste des {@link AlertDto} de l'utilisateur
     */
    @GetMapping
    public ResponseEntity<List<AlertDto>> getUserAlerts(Authentication authentication) {
        UUID userId = UUID.fromString(authentication.getName());
        return ResponseEntity.ok(alertService.getUserAlerts(userId));
    }

    /**
     * Supprime une alerte existante appartenant à l'utilisateur authentifié.
     *
     * @param authentication contexte de sécurité contenant l'identifiant ({@link UUID}) de l'utilisateur connecté
     * @param alertId        identifiant unique de l'alerte à supprimer
     * @return une réponse HTTP {@code 204 No Content} si la suppression est effectuée
     */
    @DeleteMapping("/{alertId}")
    public ResponseEntity<Void> deleteAlert(
            Authentication authentication,
            @PathVariable UUID alertId
    ) {
        UUID userId = UUID.fromString(authentication.getName());
        alertService.deleteAlert(userId, alertId);
        return ResponseEntity.noContent().build();
    }
}
