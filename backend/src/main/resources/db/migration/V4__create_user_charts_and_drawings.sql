-- ==========================================
-- 6. Table : USER_CHARTS
-- ==========================================
CREATE TABLE user_charts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    asset_code VARCHAR(12) NOT NULL,
    timeframe VARCHAR(10) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_charts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_chart UNIQUE (user_id, asset_code, timeframe)
);

-- ==========================================
-- 7. Table : CHART_DRAWINGS
-- ==========================================
CREATE TABLE chart_drawings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chart_id UUID NOT NULL,
    tool_type VARCHAR(50) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_chart_drawings_chart FOREIGN KEY (chart_id) REFERENCES user_charts(id) ON DELETE CASCADE
);

-- Optimise la récupération des annotations associées à un graphique utilisateur
CREATE INDEX IF NOT EXISTS idx_chart_drawings_chart_id ON chart_drawings(chart_id);
