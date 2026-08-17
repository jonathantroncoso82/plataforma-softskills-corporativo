CREATE TABLE IF NOT EXISTS perfis_detalhados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
  ciclo_id UUID NOT NULL REFERENCES ciclos(id) ON DELETE CASCADE,
  data_avaliacao TIMESTAMP NOT NULL DEFAULT NOW(),
  competencias JSONB NOT NULL DEFAULT '{}',
  desempenho_geral DECIMAL(5, 2) CHECK (desempenho_geral >= 0 AND desempenho_geral <= 100),
  pontos_fortes TEXT,
  areas_melhoria TEXT,
  observacoes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'arquivado')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  criado_por UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  atualizado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  UNIQUE(funcionario_id, ciclo_id)
);

CREATE INDEX idx_perfis_detalhados_funcionario_id ON perfis_detalhados(funcionario_id);
CREATE INDEX idx_perfis_detalhados_ciclo_id ON perfis_detalhados(ciclo_id);
CREATE INDEX idx_perfis_detalhados_status ON perfis_detalhados(status);
CREATE INDEX idx_perfis_detalhados_criado_em ON perfis_detalhados(criado_em DESC);

COMMENT ON TABLE perfis_detalhados IS 'Armazena perfis detalhados de funcionários com avaliações por ciclo';
COMMENT ON COLUMN perfis_detalhados.competencias IS 'Competências avaliadas em formato JSON';
COMMENT ON COLUMN perfis_detalhados.desempenho_geral IS 'Nota geral de desempenho de 0 a 100';
