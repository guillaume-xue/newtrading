package com.newtrading.marketdata;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("dev")
class FlywayMigrationIT {

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    @DisplayName("Toutes les migrations Flyway (V1 à V4) doivent s'appliquer avec succès")
    void flywayMigrations_applySuccessfully() {
        MigrationInfo[] appliedMigrations = flyway.info().applied();

        assertThat(appliedMigrations)
                .extracting(MigrationInfo::getScript)
                .contains(
                        "V1__init_schema.sql",
                        "V2__add_indexes.sql",
                        "V3__create_market_candles.sql",
                        "V4__create_user_charts_and_drawings.sql"
                );

        // Aucune migration ne doit être en état d'échec
        for (MigrationInfo info : appliedMigrations) {
            assertThat(info.getState().isFailed())
                    .as("La migration " + info.getScript() + " a échoué")
                    .isFalse();
        }
    }

    @Test
    @DisplayName("V4 : unicité (user_id, asset_code, timeframe), index et suppression en cascade")
    void userCharts_enforcesUniqueConstraintAndCascadeDelete() {
        String email = "flyway-v4-" + UUID.randomUUID() + "@test.local";
        UUID userId = jdbcTemplate.queryForObject(
                "INSERT INTO users (email, auth_provider) VALUES (?, 'LOCAL') RETURNING id",
                UUID.class,
                email
        );

        try {
            UUID chartId = jdbcTemplate.queryForObject(
                    "INSERT INTO user_charts (user_id, asset_code, timeframe) VALUES (?, 'AAPL', '1D') RETURNING id",
                    UUID.class,
                    userId
            );

            assertThatThrownBy(() -> jdbcTemplate.update(
                    "INSERT INTO user_charts (user_id, asset_code, timeframe) VALUES (?, 'AAPL', '1D')",
                    userId
            )).isInstanceOf(DataIntegrityViolationException.class);

            jdbcTemplate.update(
                    "INSERT INTO chart_drawings (chart_id, tool_type, payload) VALUES (?, 'trendline', ?::jsonb)",
                    chartId,
                    "{\"points\":[{\"t\":1,\"p\":100}]}"
            );

            Integer indexCount = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM pg_indexes WHERE tablename = 'chart_drawings' AND indexname = 'idx_chart_drawings_chart_id'",
                    Integer.class
            );
            assertThat(indexCount).isEqualTo(1);

            // Cascade delete: user_charts -> chart_drawings
            jdbcTemplate.update("DELETE FROM user_charts WHERE id = ?", chartId);
            Integer drawingsAfterChartDelete = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM chart_drawings WHERE chart_id = ?",
                    Integer.class,
                    chartId
            );
            assertThat(drawingsAfterChartDelete).isZero();

            // Cascade delete: users -> user_charts -> chart_drawings
            UUID secondChartId = jdbcTemplate.queryForObject(
                    "INSERT INTO user_charts (user_id, asset_code, timeframe) VALUES (?, 'MSFT', '1H') RETURNING id",
                    UUID.class,
                    userId
            );
            jdbcTemplate.update(
                    "INSERT INTO chart_drawings (chart_id, tool_type, payload) VALUES (?, 'fib', ?::jsonb)",
                    secondChartId,
                    "{\"levels\":[0.5,0.618]}"
            );

            jdbcTemplate.update("DELETE FROM users WHERE id = ?", userId);
            Integer chartsAfterUserDelete = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM user_charts WHERE user_id = ?",
                    Integer.class,
                    userId
            );
            Integer drawingsAfterUserDelete = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM chart_drawings WHERE chart_id = ?",
                    Integer.class,
                    secondChartId
            );
            assertThat(chartsAfterUserDelete).isZero();
            assertThat(drawingsAfterUserDelete).isZero();
        } finally {
            jdbcTemplate.update("DELETE FROM users WHERE id = ?", userId);
        }
    }
}
