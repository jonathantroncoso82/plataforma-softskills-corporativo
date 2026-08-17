-- Migration 005: Cache de relatórios e views para dashboards
-- Ciclo 2: Perfis, Relatórios e Dashboards

-- ============================================================
-- VIEW: perfil completo do funcionário com scores por teste
-- ============================================================
CREATE OR REPLACE VIEW vw_perfil_completo AS
SELECT
  u.id                        AS funcionario_id,
  u.nome                      AS funcionario_nome,
  u.email                     AS funcionario_email,
  u.departamento,
  u.cargo,
  t.id                        AS teste_id,
  t.nome                      AS teste_nome,
  ct.nome                     AS categoria_nome,
  ct.cor                      AS categoria_cor,
  ct.icone                    AS categoria_icone,
  rt.id                       AS resultado_id,
  rt.escore_total,
  rt.escore_normalizado,
  rt.classificacao,
  rt.perfil_dominante,
  rt.data_conclusao,
  ca.id                       AS ciclo_id,
  ca.nome                     AS ciclo_nome,
  ca.ano                      AS ciclo_ano,
  ca.semestre                 AS ciclo_semestre,
  ap.id                       AS aplicacao_id,
  ap.status                   AS aplicacao_status
FROM usuarios u
JOIN aplicacoes_testes ap   ON ap.funcionario_id = u.id
JOIN testes t               ON t.id = ap.teste_id
JOIN categorias_testes ct   ON ct.id = t.categoria_id
JOIN ciclos_avaliacao ca    ON ca.id = ap.ciclo_id
LEFT JOIN resultados_testes rt ON rt.aplicacao_id = ap.id
WHERE u.ativo = true
  AND ap.status = 'concluido';

-- ============================================================
-- VIEW: evolução de escores por funcionário / competência
-- ============================================================
CREATE OR REPLACE VIEW vw_evolucao_funcionario AS
SELECT
  e.funcionario_id,
  u.nome                      AS funcionario_nome,
  u.departamento,
  u.cargo,
  e.competencia_id,
  c.nome                      AS competencia_nome,
  c.categoria                 AS competencia_categoria,
  e.ciclo_id,
  ca.nome                     AS ciclo_nome,
  ca.ano                      AS ciclo_ano,
  ca.semestre                 AS ciclo_semestre,
  e.escore_anterior,
  e.escore_atual,
  e.variacao,
  e.percentual_variacao,
  e.tendencia,
  e.data_avaliacao
FROM evolucoes e
JOIN usuarios u             ON u.id = e.funcionario_id
JOIN competencias c         ON c.id = e.competencia_id
JOIN ciclos_avaliacao ca    ON ca.id = e.ciclo_id
WHERE u.ativo = true;

-- ============================================================
-- VIEW: distribuição de perfis DISC por ciclo
-- ============================================================
CREATE OR REPLACE VIEW vw_distribuicao_perfis AS
SELECT
  ca.id                       AS ciclo_id,
  ca.nome                     AS ciclo_nome,
  ca.ano,
  ca.semestre,
  rt.perfil_dominante,
  COUNT(DISTINCT rt.id)       AS total,
  COUNT(DISTINCT ap.funcionario_id) AS funcionarios
FROM resultados_testes rt
JOIN aplicacoes_testes ap   ON ap.id = rt.aplicacao_id
JOIN ciclos_avaliacao ca    ON ca.id = ap.ciclo_id
JOIN testes t               ON t.id = ap.teste_id
JOIN categorias_testes ct   ON ct.id = t.categoria_id
WHERE rt.perfil_dominante IS NOT NULL
GROUP BY ca.id, ca.nome, ca.ano, ca.semestre, rt.perfil_dominante;

-- ============================================================
-- VIEW: ranking de competências por média de escore
-- ============================================================
CREATE OR REPLACE VIEW vw_top_competencias AS
SELECT
  c.id                        AS competencia_id,
  c.nome                      AS competencia_nome,
  c.categoria,
  ca.id                       AS ciclo_id,
  ca.nome                     AS ciclo_nome,
  ROUND(AVG(pf.nivel_atual)::numeric, 2)  AS media_nivel,
  ROUND(AVG(pf.pontuacao_percentil)::numeric, 2) AS media_percentil,
  COUNT(DISTINCT pf.funcionario_id)       AS total_avaliados
FROM perfis_funcionarios pf
JOIN competencias c         ON c.id = pf.competencia_id
JOIN ciclos_avaliacao ca    ON ca.id = pf.ciclo_id
GROUP BY c.id, c.nome, c.categoria, ca.id, ca.nome;

-- ============================================================
-- TABELA: cache de relatórios gerados
-- ============================================================
CREATE TABLE IF NOT EXISTS relatorios_cache (
  id              SERIAL PRIMARY KEY,
  tipo            VARCHAR(50)  NOT NULL,  -- 'funcionario' | 'ciclo' | 'time' | 'comparativo'
  referencia_id   INTEGER,               -- funcionario_id ou ciclo_id
  parametros      JSONB        NOT NULL DEFAULT '{}',
  conteudo        JSONB        NOT NULL DEFAULT '{}',
  gerado_por      INTEGER      REFERENCES usuarios(id),
  gerado_em       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  valido_ate      TIMESTAMPTZ,
  CONSTRAINT chk_tipo CHECK (tipo IN ('funcionario','ciclo','time','comparativo'))
);

CREATE INDEX IF NOT EXISTS idx_relatorios_cache_tipo      ON relatorios_cache(tipo);
CREATE INDEX IF NOT EXISTS idx_relatorios_cache_ref       ON relatorios_cache(referencia_id);
CREATE INDEX IF NOT EXISTS idx_relatorios_cache_gerado_em ON relatorios_cache(gerado_em DESC);

-- ============================================================
-- TABELA: snapshots de métricas do dashboard
-- ============================================================
CREATE TABLE IF NOT EXISTS dashboard_snapshots (
  id              SERIAL PRIMARY KEY,
  ciclo_id        INTEGER      REFERENCES ciclos_avaliacao(id),
  metricas        JSONB        NOT NULL DEFAULT '{}',
  gerado_em       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dashboard_snapshots_ciclo ON dashboard_snapshots(ciclo_id);
CREATE INDEX IF NOT EXISTS idx_dashboard_snapshots_em    ON dashboard_snapshots(gerado_em DESC);

-- ============================================================
-- Coluna extra em perfis_funcionarios (se não existir)
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'perfis_funcionarios'
      AND column_name = 'pontuacao_percentil'
  ) THEN
    ALTER TABLE perfis_funcionarios ADD COLUMN pontuacao_percentil NUMERIC(5,2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'perfis_funcionarios'
      AND column_name = 'ciclo_id'
  ) THEN
    ALTER TABLE perfis_funcionarios ADD COLUMN ciclo_id INTEGER REFERENCES ciclos_avaliacao(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resultados_testes'
      AND column_name = 'perfil_dominante'
  ) THEN
    ALTER TABLE resultados_testes ADD COLUMN perfil_dominante VARCHAR(50);
  END IF;
END$$;
