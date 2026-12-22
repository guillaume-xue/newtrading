package com.newtrading.charts.dto;

import com.newtrading.auth.model.User;
import com.newtrading.charts.model.ChartDrawing;
import com.newtrading.charts.model.UserChart;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.OffsetDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class ChartDtoValidationTest {

    private static Validator validator;

    @BeforeAll
    static void initValidator() {
        validator = Validation.buildDefaultValidatorFactory().getValidator();
    }

    @Test
    @DisplayName("Doit accepter une requête de sauvegarde valide")
    void saveUserChartRequest_valid_hasNoViolations() {
        SaveUserChartRequest request = SaveUserChartRequest.builder()
                .assetCode("AAPL")
                .timeframe("1D")
                .drawings(List.of(
                        ChartDrawingRequest.builder()
                                .toolType("fibo")
                                .payload(Map.of("p1", Map.of("time", 1700000000, "price", 180.0)))
                                .build()
                ))
                .build();

        Set<ConstraintViolation<SaveUserChartRequest>> violations = validator.validate(request);
        assertThat(violations).isEmpty();
    }

    @Test
    @DisplayName("Doit rejeter un toolType invalide ou un payload vide/nul")
    void chartDrawingRequest_invalidToolTypeOrPayload_failsValidation() {
        ChartDrawingRequest invalidTool = ChartDrawingRequest.builder()
                .toolType("unknown_tool")
                .payload(Map.of("x", 1))
                .build();

        ChartDrawingRequest emptyPayload = ChartDrawingRequest.builder()
                .toolType("text")
                .payload(Collections.emptyMap())
                .build();

        SaveUserChartRequest invalidChart = SaveUserChartRequest.builder()
                .assetCode(" ")
                .timeframe("")
                .drawings(List.of(invalidTool, emptyPayload))
                .build();

        Set<ConstraintViolation<SaveUserChartRequest>> violations = validator.validate(invalidChart);
        assertThat(violations)
                .extracting(v -> v.getPropertyPath().toString())
                .contains("assetCode", "timeframe", "drawings[0].toolType", "drawings[1].payload");
    }

    @Test
    @DisplayName("UserChartDto.fromEntity doit mapper le graphique et ses tracés sans exposer User")
    void userChartDto_fromEntity_mapsFieldsCorrectly() {
        UUID userId = UUID.randomUUID();
        UUID chartId = UUID.randomUUID();
        UUID drawingId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();

        User owner = User.builder().id(userId).email("secret@newtrading.app").build();
        UserChart chart = UserChart.builder()
                .id(chartId)
                .user(owner)
                .assetCode("NVDA")
                .timeframe("4H")
                .updatedAt(now)
                .build();
        ChartDrawing drawing = ChartDrawing.builder()
                .id(drawingId)
                .chart(chart)
                .toolType("trendline")
                .payload(Map.of("anchor", Map.of("time", 1700000000, "price", 120.5)))
                .createdAt(now)
                .build();

        UserChartDto dto = UserChartDto.fromEntity(chart, List.of(drawing));

        assertThat(dto.getId()).isEqualTo(chartId);
        assertThat(dto.getAssetCode()).isEqualTo("NVDA");
        assertThat(dto.getTimeframe()).isEqualTo("4H");
        assertThat(dto.getUpdatedAt()).isEqualTo(now);
        assertThat(dto.getDrawings()).hasSize(1);
        assertThat(dto.getDrawings().get(0).getId()).isEqualTo(drawingId);
        assertThat(dto.getDrawings().get(0).getToolType()).isEqualTo("trendline");
        assertThat(dto.getDrawings().get(0).getPayload()).containsKey("anchor");
    }
}
