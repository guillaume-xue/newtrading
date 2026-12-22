package com.newtrading.charts.repository;

import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.charts.model.ChartDrawing;
import com.newtrading.charts.model.UserChart;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ActiveProfiles("test")
class UserChartRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserChartRepository userChartRepository;

    @Autowired
    private ChartDrawingRepository chartDrawingRepository;

    @Autowired
    private EntityManager entityManager;

    private User userA;
    private User userB;

    @BeforeEach
    void setUp() {
        chartDrawingRepository.deleteAll();
        userChartRepository.deleteAll();
        userRepository.deleteAll();

        userA = userRepository.saveAndFlush(User.builder()
                .email("trader-a@newtrading.app")
                .passwordHash("hashA")
                .authProvider("LOCAL")
                .build());
        userB = userRepository.saveAndFlush(User.builder()
                .email("trader-b@newtrading.app")
                .passwordHash("hashB")
                .authProvider("LOCAL")
                .build());
    }

    @Test
    @DisplayName("Doit persister un graphique et ses tracés JSONB avec isolation inter-utilisateurs")
    void saveAndFilterByUserAndChart_isolatesUsers() {
        UserChart chartA = userChartRepository.saveAndFlush(UserChart.builder()
                .user(userA)
                .assetCode("AAPL")
                .timeframe("1D")
                .build());

        ChartDrawing drawingA = chartDrawingRepository.saveAndFlush(ChartDrawing.builder()
                .chart(chartA)
                .toolType("line")
                .payload(Map.of(
                        "p1", Map.of("time", 1700000000, "price", 180.5),
                        "p2", Map.of("time", 1700086400, "price", 185.0)
                ))
                .build());

        entityManager.clear();

        UserChart foundChart = userChartRepository
                .findByUserIdAndAssetCodeAndTimeframe(userA.getId(), "AAPL", "1D")
                .orElseThrow();
        assertThat(foundChart.getId()).isEqualTo(chartA.getId());
        assertThat(foundChart.getUpdatedAt()).isNotNull();

        List<ChartDrawing> drawingsA = chartDrawingRepository
                .findByChartIdAndChartUserIdOrderByCreatedAtAsc(chartA.getId(), userA.getId());
        assertThat(drawingsA).hasSize(1);
        assertThat(drawingsA.get(0).getToolType()).isEqualTo("line");
        assertThat(drawingsA.get(0).getPayload()).containsKeys("p1", "p2");
        assertThat(drawingsA.get(0).getCreatedAt()).isNotNull();

        // Isolation stricte : userB ne doit pas voir les graphiques ou tracés de userA
        assertThat(userChartRepository.findByIdAndUserId(chartA.getId(), userB.getId())).isEmpty();
        assertThat(userChartRepository.findByUserIdAndAssetCodeAndTimeframe(userB.getId(), "AAPL", "1D")).isEmpty();
        assertThat(chartDrawingRepository.findByChartIdAndChartUserIdOrderByCreatedAtAsc(chartA.getId(), userB.getId())).isEmpty();
        assertThat(chartDrawingRepository.findByIdAndChartUserId(drawingA.getId(), userB.getId())).isEmpty();
    }

    @Test
    @DisplayName("Doit rejeter un doublon (userId, assetCode, timeframe)")
    void save_duplicateUserChart_throwsDataIntegrityViolationException() {
        userChartRepository.saveAndFlush(UserChart.builder()
                .user(userA)
                .assetCode("BTC")
                .timeframe("1H")
                .build());

        UserChart duplicate = UserChart.builder()
                .user(userA)
                .assetCode("BTC")
                .timeframe("1H")
                .build();

        assertThatThrownBy(() -> userChartRepository.saveAndFlush(duplicate))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
