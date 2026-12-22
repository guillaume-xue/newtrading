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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserChartServiceTest {

    @Mock
    private UserChartRepository userChartRepository;

    @Mock
    private ChartDrawingRepository chartDrawingRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserChartService userChartService;

    private UUID userId;
    private UUID otherUserId;
    private User owner;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        otherUserId = UUID.randomUUID();
        owner = User.builder().id(userId).email("trader@newtrading.app").build();
    }

    @Test
    @DisplayName("saveUserChart crée un nouveau graphique et ses tracés")
    void saveUserChart_createsNewChartAndDrawings() {
        UUID chartId = UUID.randomUUID();
        SaveUserChartRequest request = SaveUserChartRequest.builder()
                .assetCode(" aapl ")
                .timeframe("1D")
                .drawings(List.of(ChartDrawingRequest.builder()
                        .toolType("line")
                        .payload(Map.of("p1", Map.of("time", 1700000000, "price", 180.0)))
                        .build()))
                .build();

        when(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userId, "AAPL", "1D"))
                .thenReturn(Optional.empty());
        when(userRepository.findById(userId)).thenReturn(Optional.of(owner));
        when(userChartRepository.saveAndFlush(any(UserChart.class))).thenAnswer(inv -> {
            UserChart chart = inv.getArgument(0);
            chart.setId(chartId);
            chart.setUpdatedAt(OffsetDateTime.now());
            return chart;
        });
        when(chartDrawingRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));

        UserChartDto result = userChartService.saveUserChart(userId, request);

        assertThat(result.getId()).isEqualTo(chartId);
        assertThat(result.getAssetCode()).isEqualTo("AAPL");
        assertThat(result.getDrawings()).hasSize(1);
        verify(chartDrawingRepository).deleteByChartId(chartId);
        verify(chartDrawingRepository).saveAll(anyList());
    }

    @Test
    @DisplayName("saveUserChart met à jour un graphique existant et remplace ses tracés")
    void saveUserChart_updatesExistingChartAndReplacesDrawings() {
        UUID chartId = UUID.randomUUID();
        UserChart existing = UserChart.builder()
                .id(chartId)
                .user(owner)
                .assetCode("NVDA")
                .timeframe("4H")
                .updatedAt(OffsetDateTime.now().minusDays(1))
                .build();

        SaveUserChartRequest request = SaveUserChartRequest.builder()
                .assetCode("nvda")
                .timeframe("4H")
                .drawings(List.of())
                .build();

        when(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userId, "NVDA", "4H"))
                .thenReturn(Optional.of(existing));
        when(userChartRepository.saveAndFlush(existing)).thenReturn(existing);

        UserChartDto result = userChartService.saveUserChart(userId, request);

        assertThat(result.getId()).isEqualTo(chartId);
        assertThat(result.getDrawings()).isEmpty();
        verify(userRepository, never()).findById(any());
        verify(chartDrawingRepository).deleteByChartId(chartId);
        verify(chartDrawingRepository, never()).saveAll(anyList());
    }

    @Test
    @DisplayName("saveUserChart lève 404 USER_NOT_FOUND si l'utilisateur est introuvable")
    void saveUserChart_unknownUser_throws404() {
        SaveUserChartRequest request = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(List.of())
                .build();

        when(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userId, "AAPL", "1D"))
                .thenReturn(Optional.empty());
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userChartService.saveUserChart(userId, request))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
                    assertThat(be.getErrorCode()).isEqualTo("USER_NOT_FOUND");
                });
    }

    @Test
    @DisplayName("getUserChart normalise l'actif et retourne le graphique avec ses tracés")
    void getUserChart_normalizesAssetAndReturnsChart() {
        UUID chartId = UUID.randomUUID();
        UserChart chart = UserChart.builder()
                .id(chartId)
                .user(owner)
                .assetCode("BTC")
                .timeframe("1H")
                .updatedAt(OffsetDateTime.now())
                .build();
        ChartDrawing drawing = ChartDrawing.builder()
                .id(UUID.randomUUID())
                .chart(chart)
                .toolType("fibo")
                .payload(Map.of("levels", List.of(0.5, 0.618)))
                .createdAt(OffsetDateTime.now())
                .build();

        when(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userId, "BTC", "1H"))
                .thenReturn(Optional.of(chart));
        when(chartDrawingRepository.findByChartIdOrderByCreatedAtAsc(chartId))
                .thenReturn(List.of(drawing));

        UserChartDto result = userChartService.getUserChart(userId, " btc ", " 1H ");

        assertThat(result.getAssetCode()).isEqualTo("BTC");
        assertThat(result.getDrawings()).hasSize(1);
    }

    @Test
    @DisplayName("getUserChart lève 404 CHART_NOT_FOUND si absent et 400 si paramètres vides")
    void getUserChart_missingOrBlank_throwsBusinessException() {
        when(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userId, "ETH", "1D"))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> userChartService.getUserChart(userId, "eth", "1D"))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
                    assertThat(be.getErrorCode()).isEqualTo("CHART_NOT_FOUND");
                });

        assertThatThrownBy(() -> userChartService.getUserChart(userId, " ", "1D"))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(be.getErrorCode()).isEqualTo("INVALID_CHART_PARAMS");
                });
    }

    @Test
    @DisplayName("deleteUserChart vérifie la propriété et rejette un autre utilisateur en 403")
    void deleteUserChart_enforcesOwnership() {
        UUID chartId = UUID.randomUUID();
        UserChart chart = UserChart.builder().id(chartId).user(owner).assetCode("AAPL").timeframe("1D").build();

        when(userChartRepository.findById(chartId)).thenReturn(Optional.of(chart));

        assertThatThrownBy(() -> userChartService.deleteUserChart(otherUserId, chartId))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getStatus()).isEqualTo(HttpStatus.FORBIDDEN);
                    assertThat(be.getErrorCode()).isEqualTo("FORBIDDEN_CHART_ACCESS");
                });

        verify(userChartRepository, never()).delete(any());

        userChartService.deleteUserChart(userId, chartId);
        verify(chartDrawingRepository).deleteByChartId(chartId);
        verify(userChartRepository).delete(chart);
    }

    @Test
    @DisplayName("deleteUserChart lève 404 CHART_NOT_FOUND si le graphique n'existe pas")
    void deleteUserChart_notFound_throws404() {
        UUID chartId = UUID.randomUUID();
        when(userChartRepository.findById(chartId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userChartService.deleteUserChart(userId, chartId))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
                    assertThat(be.getErrorCode()).isEqualTo("CHART_NOT_FOUND");
                });
    }
}
