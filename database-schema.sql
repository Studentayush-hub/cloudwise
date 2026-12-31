-- ==========================================
-- CLOUDWISE DATABASE SCHEMA
-- PostgreSQL / Neon
-- ==========================================

-- ==========================================
-- 1. USERS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) UNIQUE NOT NULL,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 2. SCENARIOS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS scenarios (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT REFERENCES users(id)
        ON DELETE SET NULL,

    scenario_name VARCHAR(150) NOT NULL,

    application_type VARCHAR(50) NOT NULL,

    control_level VARCHAR(30) NOT NULL,

    management_level VARCHAR(30) NOT NULL,

    budget_level VARCHAR(30) NOT NULL,

    scalability_level VARCHAR(30) NOT NULL,

    recommended_model VARCHAR(20) NOT NULL,

    recommendation_reasons JSONB DEFAULT '[]'::jsonb,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 3. COST COMPARISONS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS cost_comparisons (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    scenario_id BIGINT NOT NULL
        REFERENCES scenarios(id)
        ON DELETE CASCADE,

    iaas_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    paas_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    saas_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    on_premise_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    cheapest_option VARCHAR(30),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 4. AUTOSCALING RESULTS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS autoscaling_results (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    scenario_id BIGINT NOT NULL
        REFERENCES scenarios(id)
        ON DELETE CASCADE,

    workload_data JSONB NOT NULL,

    hourly_results JSONB NOT NULL,

    autoscaling_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    fixed_provisioning_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,

    savings NUMERIC(12, 2) NOT NULL DEFAULT 0,

    savings_percentage NUMERIC(6, 2) NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- 5. CREATE INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_scenarios_user_id
ON scenarios(user_id);

CREATE INDEX IF NOT EXISTS idx_scenarios_created_at
ON scenarios(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_cost_comparisons_scenario_id
ON cost_comparisons(scenario_id);

CREATE INDEX IF NOT EXISTS idx_autoscaling_scenario_id
ON autoscaling_results(scenario_id);


-- ==========================================
-- 6. DATABASE SETUP COMPLETED
-- ==========================================

SELECT 'CloudWise database schema created successfully!'
AS message;