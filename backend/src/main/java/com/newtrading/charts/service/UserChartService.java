package com.newtrading.charts.service;

import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.charts.dto.ChartDrawingRequest;
import com.newtrading.charts.dto.SaveUserChartRequest;
import com.newtrading.charts.dto.UserChartDto;
import com.newtrading.charts.model.ChartDrawing;
import com.newtrading.charts.model.UserChart;
import com.newtrading.charts.repository.ChartDrawingRepository;
import com.newtrading.charts.repository.UserChartRepository;
import com.newtrading.shared.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Service métier gérant la consultation, la sauvegarde et la suppression des graphiques utilisateur
 * et de leurs tracés associés, avec contrôle strict de propriété.
 */
@Service
@RequiredArgsConstructor
public class UserChartService {

    public static final int MAX_DRAWINGS_PER_CHART = 30;
    public static final int MAX_CHARTS_PER_USER = 5;

    private final UserChartRepository userChartRepository;
    private final ChartDrawingRepository chartDrawingRepository;
    private final UserRepository userRepository;

    /**
     * Liste l'ensemble des graphiques appartenant à un utilisateur, triés par date de mise à jour décroissante.
     */
    @Transactional(readOnly = true)
    public List<UserChartDto> getUserCharts(UUID userId) {
        return userChartRepository.findByUserIdOrderByUpdatedAtDesc(userId).stream()
                .map(chart -> UserChartDto.fromEntity(
                        chart,
                        chartDrawingRepository.findByChartIdOrderByCreatedAtAsc(chart.getId())
                ))
                .toList();
    }

    /**
     * Récupère le graphique d'un utilisateur pour un actif et une unité de temps donnés.
     */
    @Transactional(readOnly = true)
    public UserChartDto getUserChart(UUID userId, String assetCode, String timeframe) {
        if (assetCode == null || assetCode.isBlank() || timeframe == null || timeframe.isBlank()) {
            throw new BusinessException(
                    "L'actif et l'unité de temps sont requis",
                    HttpStatus.BAD_REQUEST,
                    "INVALID_CHART_PARAMS"
            );
        }

        String normalizedAsset = assetCode.trim().toUpperCase();
        String normalizedTimeframe = timeframe.trim();

        UserChart chart = userChartRepository
                .findByUserIdAndAssetCodeAndTimeframe(userId, normalizedAsset, normalizedTimeframe)
                .orElseThrow(() -> new BusinessException(
                        "Graphique introuvable pour cet actif et cette unité de temps",
                        HttpStatus.NOT_FOUND,
                        "CHART_NOT_FOUND"
                ));

        List<ChartDrawing> drawings = chartDrawingRepository.findByChartIdOrderByCreatedAtAsc(chart.getId());
        return UserChartDto.fromEntity(chart, drawings);
    }

    /**
     * Crée ou met à jour l'état complet d'un graphique utilisateur {@code (assetCode, timeframe)}
     * en remplaçant atomiquement ses tracés, tout en appliquant les quotas de volumétrie (30 éditions / 5 graphiques).
     */
    @Transactional
    public UserChartDto saveUserChart(UUID userId, SaveUserChartRequest request) {
        if (request.getDrawings() != null && request.getDrawings().size() > MAX_DRAWINGS_PER_CHART) {
            throw new BusinessException(
                    "Quota dépassé : un graphique ne peut contenir plus de 30 éditions",
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "CHART_DRAWINGS_QUOTA_EXCEEDED"
            );
        }

        String normalizedAsset = request.getAssetCode().trim().toUpperCase();
        String normalizedTimeframe = request.getTimeframe().trim();

        // Verrou pessimiste sur l'utilisateur pour sérialiser les sauvegardes concurrentes
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new BusinessException(
                        "Utilisateur non trouvé",
                        HttpStatus.NOT_FOUND,
                        "USER_NOT_FOUND"
                ));

        UserChart chart = userChartRepository
                .findByUserIdAndAssetCodeAndTimeframe(userId, normalizedAsset, normalizedTimeframe)
                .orElse(null);

        if (chart == null) {
            if (userChartRepository.countByUserId(userId) >= MAX_CHARTS_PER_USER) {
                throw new BusinessException(
                        "Quota dépassé : un utilisateur ne peut sauvegarder plus de 5 graphiques distincts",
                        HttpStatus.CONFLICT,
                        "USER_CHARTS_QUOTA_EXCEEDED"
                );
            }
            chart = UserChart.builder()
                    .user(user)
                    .assetCode(normalizedAsset)
                    .timeframe(normalizedTimeframe)
                    .build();
        } else {
            chart.setUpdatedAt(OffsetDateTime.now());
        }

        chart = userChartRepository.saveAndFlush(chart);

        chartDrawingRepository.deleteByChartId(chart.getId());
        chartDrawingRepository.flush();

        final UserChart savedChart = chart;
        List<ChartDrawing> savedDrawings;
        if (request.getDrawings() == null || request.getDrawings().isEmpty()) {
            savedDrawings = Collections.emptyList();
        } else {
            List<ChartDrawing> toSave = request.getDrawings().stream()
                    .map(req -> toDrawingEntity(savedChart, req))
                    .toList();
            savedDrawings = chartDrawingRepository.saveAll(toSave);
        }

        return UserChartDto.fromEntity(savedChart, savedDrawings);
    }

    /**
     * Supprime un graphique et ses tracés après vérification de sa propriété par l'utilisateur.
     */
    @Transactional
    public void deleteUserChart(UUID userId, UUID chartId) {
        UserChart chart = userChartRepository.findById(chartId)
                .orElseThrow(() -> new BusinessException(
                        "Graphique introuvable",
                        HttpStatus.NOT_FOUND,
                        "CHART_NOT_FOUND"
                ));

        if (!chart.getUser().getId().equals(userId)) {
            throw new BusinessException(
                    "Action non autorisée sur ce graphique",
                    HttpStatus.FORBIDDEN,
                    "FORBIDDEN_CHART_ACCESS"
            );
        }

        chartDrawingRepository.deleteByChartId(chart.getId());
        userChartRepository.delete(chart);
    }

    private ChartDrawing toDrawingEntity(UserChart chart, ChartDrawingRequest request) {
        return ChartDrawing.builder()
                .chart(chart)
                .toolType(request.getToolType().trim())
                .payload(request.getPayload())
                .build();
    }
}
