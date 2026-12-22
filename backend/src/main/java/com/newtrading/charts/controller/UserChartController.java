package com.newtrading.charts.controller;

import com.newtrading.auth.model.User;
import com.newtrading.charts.dto.SaveUserChartRequest;
import com.newtrading.charts.dto.UserChartDto;
import com.newtrading.charts.service.UserChartService;
import com.newtrading.shared.exception.BusinessException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST sécurisé exposant les endpoints de lecture, sauvegarde et suppression
 * des graphiques utilisateur et de leurs tracés sous {@code /api/v1/charts}.
 */
@RestController
@RequestMapping("/api/v1/charts")
@RequiredArgsConstructor
public class UserChartController {

    private final UserChartService userChartService;

    /**
     * Liste tous les graphiques enregistrés par l'utilisateur authentifié.
     */
    @GetMapping
    public ResponseEntity<List<UserChartDto>> getUserCharts(@AuthenticationPrincipal User currentUser) {
        UUID userId = extractUserId(currentUser);
        return ResponseEntity.ok(userChartService.getUserCharts(userId));
    }

    /**
     * Récupère le graphique et les tracés de l'utilisateur pour un actif et une unité de temps donnés.
     */
    @GetMapping("/{assetCode}/{timeframe}")
    public ResponseEntity<UserChartDto> getUserChart(
            @AuthenticationPrincipal User currentUser,
            @PathVariable String assetCode,
            @PathVariable String timeframe
    ) {
        UUID userId = extractUserId(currentUser);
        return ResponseEntity.ok(userChartService.getUserChart(userId, assetCode, timeframe));
    }

    /**
     * Crée ou met à jour le graphique utilisateur pour le couple {@code (assetCode, timeframe)}.
     */
    @PutMapping
    public ResponseEntity<UserChartDto> saveUserChart(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody SaveUserChartRequest request
    ) {
        UUID userId = extractUserId(currentUser);
        return ResponseEntity.ok(userChartService.saveUserChart(userId, request));
    }

    /**
     * Supprime un graphique appartenant à l'utilisateur authentifié.
     */
    @DeleteMapping("/{chartId}")
    public ResponseEntity<Void> deleteUserChart(
            @AuthenticationPrincipal User currentUser,
            @PathVariable UUID chartId
    ) {
        UUID userId = extractUserId(currentUser);
        userChartService.deleteUserChart(userId, chartId);
        return ResponseEntity.noContent().build();
    }

    private UUID extractUserId(User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new BusinessException("Session utilisateur invalide ou expirée", HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
        }
        return currentUser.getId();
    }
}
