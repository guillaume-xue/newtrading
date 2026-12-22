package com.newtrading.charts.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.charts.dto.ChartDrawingRequest;
import com.newtrading.charts.dto.SaveUserChartRequest;
import com.newtrading.charts.model.UserChart;
import com.newtrading.charts.repository.ChartDrawingRepository;
import com.newtrading.charts.repository.UserChartRepository;
import com.newtrading.charts.service.UserChartService;
import com.newtrading.shared.exception.BusinessException;
import com.newtrading.shared.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserChartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserChartRepository userChartRepository;

    @Autowired
    private ChartDrawingRepository chartDrawingRepository;

    @Autowired
    private UserChartService userChartService;

    private UUID userAId;
    private String tokenUserA;
    private String tokenUserB;

    @BeforeEach
    void setUp() {
        chartDrawingRepository.deleteAll();
        userChartRepository.deleteAll();
        userRepository.deleteAll();

        User userA = userRepository.saveAndFlush(User.builder()
                .email("chart-a@newtrading.app")
                .passwordHash("hashA")
                .authProvider("LOCAL")
                .build());
        userAId = userA.getId();

        User userB = userRepository.saveAndFlush(User.builder()
                .email("chart-b@newtrading.app")
                .passwordHash("hashB")
                .authProvider("LOCAL")
                .build());

        tokenUserA = jwtTokenProvider.generateToken(userA.getId(), userA.getEmail());
        tokenUserB = jwtTokenProvider.generateToken(userB.getId(), userB.getEmail());
    }

    @Test
    @DisplayName("Tout appel sans JWT valide est rejeté en 401 Unauthorized")
    void unauthenticatedOrInvalidJwt_returns401() throws Exception {
        SaveUserChartRequest request = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(List.of())
                .build();

        mockMvc.perform(get("/api/v1/charts"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/charts/AAPL/1D"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/v1/charts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(delete("/api/v1/charts/" + UUID.randomUUID()))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/charts/AAPL/1D")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Cycle complet CRUD + isolation inter-utilisateurs + validation centralisée")
    void saveReadUpdateDelete_enforcesOwnershipAndValidation() throws Exception {
        SaveUserChartRequest initialSave = SaveUserChartRequest.builder()
                .assetCode("aapl")
                .timeframe("1D")
                .drawings(List.of(
                        ChartDrawingRequest.builder()
                                .toolType("line")
                                .payload(Map.of("p1", Map.of("time", 1700000000, "price", 180.0)))
                                .build()
                ))
                .build();

        MvcResult saveResult = mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(initialSave)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.assetCode").value("AAPL"))
                .andExpect(jsonPath("$.timeframe").value("1D"))
                .andExpect(jsonPath("$.drawings", hasSize(1)))
                .andExpect(jsonPath("$.drawings[0].toolType").value("line"))
                .andReturn();

        String chartId = objectMapper.readTree(saveResult.getResponse().getContentAsString()).get("id").asText();

        // Lecture par (assetCode, timeframe) et liste
        mockMvc.perform(get("/api/v1/charts/aapl/1D")
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(chartId))
                .andExpect(jsonPath("$.drawings", hasSize(1)));

        mockMvc.perform(get("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        // Mise à jour : remplace les tracés sans dupliquer le graphique
        SaveUserChartRequest updatedSave = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(List.of(
                        ChartDrawingRequest.builder()
                                .toolType("fibo")
                                .payload(Map.of("p1", Map.of("time", 1700000000, "price", 180.0)))
                                .build(),
                        ChartDrawingRequest.builder()
                                .toolType("text")
                                .payload(Map.of("text", "Support"))
                                .build()
                ))
                .build();

        mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedSave)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(chartId))
                .andExpect(jsonPath("$.drawings", hasSize(2)));

        // Validation centralisée via GlobalExceptionHandler
        SaveUserChartRequest invalidRequest = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(List.of(
                        ChartDrawingRequest.builder()
                                .toolType("invalid_tool")
                                .payload(Collections.emptyMap())
                                .build()
                ))
                .build();

        mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        // Isolation inter-utilisateurs : userB ne voit pas le graphique de userA et ne peut pas le supprimer
        mockMvc.perform(get("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get("/api/v1/charts/AAPL/1D")
                        .header("Authorization", "Bearer " + tokenUserB))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CHART_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/charts/" + chartId)
                        .header("Authorization", "Bearer " + tokenUserB))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN_CHART_ACCESS"));

        // Suppression par le propriétaire userA
        mockMvc.perform(delete("/api/v1/charts/" + chartId)
                        .header("Authorization", "Bearer " + tokenUserA))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Quotas HTTP : 422 au-delà de 30 éditions et 409 au-delà de 5 graphiques distincts")
    void saveUserChart_enforcesQuotasWithExplicitHttpStatus() throws Exception {
        List<ChartDrawingRequest> thirtyOneDrawings = IntStream.range(0, 31)
                .mapToObj(i -> ChartDrawingRequest.builder()
                        .toolType("line")
                        .payload(Map.of("index", i))
                        .build())
                .toList();

        SaveUserChartRequest tooManyDrawings = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(thirtyOneDrawings)
                .build();

        mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tooManyDrawings)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("CHART_DRAWINGS_QUOTA_EXCEEDED"));

        for (int i = 1; i <= 5; i++) {
            SaveUserChartRequest chartRequest = SaveUserChartRequest.builder()
                    .assetCode("ASSET" + i)
                    .timeframe("1D")
                    .drawings(List.of())
                    .build();

            mockMvc.perform(put("/api/v1/charts")
                            .header("Authorization", "Bearer " + tokenUserA)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(chartRequest)))
                    .andExpect(status().isOk());
        }

        SaveUserChartRequest sixthChart = SaveUserChartRequest.builder()
                .assetCode("ASSET6")
                .timeframe("1D")
                .drawings(List.of())
                .build();

        mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sixthChart)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("USER_CHARTS_QUOTA_EXCEEDED"));

        // La mise à jour d'un des 5 graphiques existants reste autorisée
        SaveUserChartRequest updateExisting = SaveUserChartRequest.builder()
                .assetCode("ASSET1")
                .timeframe("1D")
                .drawings(thirtyOneDrawings.subList(0, 30))
                .build();

        mockMvc.perform(put("/api/v1/charts")
                        .header("Authorization", "Bearer " + tokenUserA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateExisting)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.drawings", hasSize(30)));
    }

    @Test
    @DisplayName("Concurrence : des sauvegardes simultanées ne peuvent jamais dépasser 5 graphiques ni 30 éditions")
    void concurrentSaves_neverExceedChartOrDrawingQuotas() throws Exception {
        int threads = 8;
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        AtomicInteger quotaRejections = new AtomicInteger();
        List<Future<?>> futures = new ArrayList<>();

        try {
            for (int i = 0; i < threads; i++) {
                final String symbol = "SYM" + i;
                futures.add(executor.submit(() -> {
                    ready.countDown();
                    start.await();
                    try {
                        userChartService.saveUserChart(userAId, SaveUserChartRequest.builder()
                                .assetCode(symbol)
                                .timeframe("1D")
                                .drawings(List.of())
                                .build());
                        successes.incrementAndGet();
                    } catch (BusinessException ex) {
                        if (ex.getStatus() == HttpStatus.CONFLICT
                                && "USER_CHARTS_QUOTA_EXCEEDED".equals(ex.getErrorCode())) {
                            quotaRejections.incrementAndGet();
                        } else {
                            throw ex;
                        }
                    }
                    return null;
                }));
            }

            assertThat(ready.await(5, TimeUnit.SECONDS)).isTrue();
            start.countDown();

            for (Future<?> future : futures) {
                future.get(15, TimeUnit.SECONDS);
            }

            assertThat(successes.get()).isEqualTo(5);
            assertThat(quotaRejections.get()).isEqualTo(3);
            assertThat(userChartRepository.countByUserId(userAId)).isEqualTo(5);

            // Mises à jour concurrentes d'un même graphique existant avec 30 éditions chacune
            UserChart existingChart = userChartRepository.findByUserIdOrderByUpdatedAtDesc(userAId).get(0);
            String existingSymbol = existingChart.getAssetCode();
            UUID existingChartId = existingChart.getId();

            int updateThreads = 4;
            CountDownLatch updateReady = new CountDownLatch(updateThreads);
            CountDownLatch updateStart = new CountDownLatch(1);
            List<Future<?>> updateFutures = new ArrayList<>();
            List<ChartDrawingRequest> thirtyDrawings = IntStream.range(0, 30)
                    .mapToObj(idx -> ChartDrawingRequest.builder()
                            .toolType("line")
                            .payload(Map.of("index", idx))
                            .build())
                    .toList();

            for (int i = 0; i < updateThreads; i++) {
                updateFutures.add(executor.submit(() -> {
                    updateReady.countDown();
                    updateStart.await();
                    userChartService.saveUserChart(userAId, SaveUserChartRequest.builder()
                            .assetCode(existingSymbol)
                            .timeframe("1D")
                            .drawings(thirtyDrawings)
                            .build());
                    return null;
                }));
            }

            assertThat(updateReady.await(5, TimeUnit.SECONDS)).isTrue();
            updateStart.countDown();

            for (Future<?> future : updateFutures) {
                future.get(15, TimeUnit.SECONDS);
            }

            assertThat(chartDrawingRepository.findByChartIdOrderByCreatedAtAsc(existingChartId)).hasSize(30);
        } finally {
            executor.shutdownNow();
        }
    }
}
