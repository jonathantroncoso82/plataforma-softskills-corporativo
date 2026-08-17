-- ============================================================
-- SOFTSKILLS PLATFORM — Schema Completo (Ciclo 0)
-- Banco: PostgreSQL | Dialeto: $1 placeholders
-- ============================================================

-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUM TYPES
-- ============================================================
DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('active', 'inactive', 'pending');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE question_type AS ENUM ('single_choice', 'multiple_choice', 'scale', 'text');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE assignment_status AS ENUM ('pending', 'in_progress', 'completed', 'expired', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE session_status AS ENUM ('started', 'in_progress', 'finished', 'abandoned');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'START_TEST', 'FINISH_TEST');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(150) NOT NULL,
  description TEXT,
  parent_id   UUID REFERENCES departments(id) ON DELETE SET NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_departments_parent ON departments(parent_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_departments_name ON departments(LOWER(name)) WHERE is_active = TRUE;

-- ============================================================
-- ROLES
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(80) NOT NULL UNIQUE,
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '[]',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(200) NOT NULL,
  email           VARCHAR(254) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  status          user_status NOT NULL DEFAULT 'active',
  department_id   UUID REFERENCES departments(id) ON DELETE SET NULL,
  job_title       VARCHAR(150),
  avatar_url      TEXT,
  hire_date       DATE,
  birth_date      DATE,
  phone           VARCHAR(30),
  refresh_token   TEXT,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_department ON users(department_id);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- ============================================================
-- USER_ROLES  (N:N)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_roles (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id    UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  granted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  PRIMARY KEY (user_id, role_id)
);

-- ============================================================
-- TEST_CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS test_categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(150) NOT NULL,
  slug        VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  icon        VARCHAR(100),
  color       VARCHAR(20) DEFAULT '#6366F1',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TESTS
-- ============================================================
CREATE TABLE IF NOT EXISTS tests (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title               VARCHAR(200) NOT NULL,
  slug                VARCHAR(200) NOT NULL UNIQUE,
  description         TEXT,
  instructions        TEXT,
  category_id         UUID REFERENCES test_categories(id) ON DELETE SET NULL,
  estimated_minutes   INTEGER NOT NULL DEFAULT 30,
  max_retakes         INTEGER NOT NULL DEFAULT 1,
  passing_score       NUMERIC(5,2),
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  is_public           BOOLEAN NOT NULL DEFAULT FALSE,
  scoring_config      JSONB NOT NULL DEFAULT '{}',
  tags                TEXT[] NOT NULL DEFAULT '{}',
  version             INTEGER NOT NULL DEFAULT 1,
  created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tests_category ON tests(category_id);
CREATE INDEX IF NOT EXISTS idx_tests_slug ON tests(slug);
CREATE INDEX IF NOT EXISTS idx_tests_active ON tests(is_active);

-- ============================================================
-- QUESTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS questions (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id        UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  body           TEXT NOT NULL,
  type           question_type NOT NULL DEFAULT 'single_choice',
  order_index    INTEGER NOT NULL DEFAULT 0,
  is_required    BOOLEAN NOT NULL DEFAULT TRUE,
  weight         NUMERIC(5,2) NOT NULL DEFAULT 1.0,
  dimension      VARCHAR(100),
  explanation    TEXT,
  metadata       JSONB NOT NULL DEFAULT '{}',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_test ON questions(test_id, order_index);

-- ============================================================
-- QUESTION_OPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS question_options (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id   UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label         TEXT NOT NULL,
  value         VARCHAR(100) NOT NULL,
  score         NUMERIC(5,2) NOT NULL DEFAULT 0,
  order_index   INTEGER NOT NULL DEFAULT 0,
  dimension_tag VARCHAR(100),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_question_options_question ON question_options(question_id, order_index);

-- ============================================================
-- TEST_ASSIGNMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS test_assignments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id         UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  status          assignment_status NOT NULL DEFAULT 'pending',
  due_date        TIMESTAMPTZ,
  assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  cancelled_at    TIMESTAMPTZ,
  notes           TEXT,
  retake_count    INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_user ON test_assignments(user_id, status);
CREATE INDEX IF NOT EXISTS idx_assignments_test ON test_assignments(test_id);
CREATE INDEX IF NOT EXISTS idx_assignments_due ON test_assignments(due_date) WHERE status = 'pending';

-- ============================================================
-- TEST_SESSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS test_sessions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id   UUID NOT NULL REFERENCES test_assignments(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id         UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  status          session_status NOT NULL DEFAULT 'started',
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finished_at     TIMESTAMPTZ,
  time_spent_secs INTEGER,
  ip_address      INET,
  user_agent      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_assignment ON test_sessions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON test_sessions(user_id, status);

-- ============================================================
-- TEST_ANSWERS
-- ============================================================
CREATE TABLE IF NOT EXISTS test_answers (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id         UUID NOT NULL REFERENCES test_sessions(id) ON DELETE CASCADE,
  question_id        UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_option_id UUID REFERENCES question_options(id) ON DELETE SET NULL,
  text_answer        TEXT,
  scale_value        INTEGER,
  answered_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  time_spent_secs    INTEGER,
  UNIQUE (session_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_answers_session ON test_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_answers_question ON test_answers(question_id);

-- ============================================================
-- TEST_RESULTS
-- ============================================================
CREATE TABLE IF NOT EXISTS test_results (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id        UUID NOT NULL UNIQUE REFERENCES test_sessions(id) ON DELETE CASCADE,
  assignment_id     UUID NOT NULL REFERENCES test_assignments(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_id           UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  total_score       NUMERIC(8,2) NOT NULL DEFAULT 0,
  max_possible      NUMERIC(8,2) NOT NULL DEFAULT 0,
  percentage        NUMERIC(5,2) NOT NULL DEFAULT 0,
  passed            BOOLEAN,
  dimension_scores  JSONB NOT NULL DEFAULT '{}',
  interpretation    TEXT,
  recommendations   JSONB NOT NULL DEFAULT '[]',
  raw_data          JSONB NOT NULL DEFAULT '{}',
  completed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_results_user ON test_results(user_id);
CREATE INDEX IF NOT EXISTS idx_results_test ON test_results(test_id);
CREATE INDEX IF NOT EXISTS idx_results_completed ON test_results(completed_at);

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  career_anchor       VARCHAR(100),
  disc_profile        VARCHAR(10),
  dominant_traits     TEXT[] NOT NULL DEFAULT '{}',
  strengths           TEXT[] NOT NULL DEFAULT '{}',
  development_areas   TEXT[] NOT NULL DEFAULT '{}',
  overall_score       NUMERIC(5,2),
  tests_completed     INTEGER NOT NULL DEFAULT 0,
  last_evaluated_at   TIMESTAMPTZ,
  summary             TEXT,
  metadata            JSONB NOT NULL DEFAULT '{}',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_user ON profiles(user_id);

-- ============================================================
-- PROFILE_EVOLUTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS profile_evolutions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  result_id       UUID NOT NULL REFERENCES test_results(id) ON DELETE CASCADE,
  test_id         UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  snapshot        JSONB NOT NULL DEFAULT '{}',
  delta           JSONB NOT NULL DEFAULT '{}',
  period_label    VARCHAR(50),
  evaluated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evolutions_user ON profile_evolutions(user_id, evaluated_at);
CREATE INDEX IF NOT EXISTS idx_evolutions_test ON profile_evolutions(test_id);

-- ============================================================
-- AUDIT_LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  action        audit_action NOT NULL,
  resource_type VARCHAR(80),
  resource_id   UUID,
  ip_address    INET,
  user_agent    TEXT,
  details       JSONB NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_logs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action, created_at);

-- ============================================================
-- TRIGGER: updated_at automático
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'departments','roles','users','test_categories','tests',
    'questions','question_options','test_assignments','test_sessions',
    'test_answers','test_results','profiles'
  ] LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I;
       CREATE TRIGGER trg_%I_updated_at
       BEFORE UPDATE ON %I
       FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      t, t, t, t
    );
  END LOOP;
END $$;
