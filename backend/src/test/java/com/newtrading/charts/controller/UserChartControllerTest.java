package com.newtrading.charts.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.charts.dto.ChartDrawingRequest;
import com.newtrading.charts.dto.SaveUserChartRequest;
import com.newtrading.charts.repository.ChartDrawingRepository;
import com.newtrading.charts.repository.UserChartRepository;
import com.newtrading.shared.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Collections;
import java.util.List;
import java.util.Map;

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

        mockMvc.perform(get("/api/v1/charts/AAPL/1D"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/v1/charts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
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
}
