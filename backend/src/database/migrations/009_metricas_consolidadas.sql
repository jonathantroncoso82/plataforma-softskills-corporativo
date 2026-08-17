CREATE TABLE IF NOT EXISTS metricas_consolidadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ciclo_id UUID NOT NULL REFERENCES ciclos(id) ON DELETE CASCADE,
  departamento_id UUID REFERENCES departamentos(id) ON DELETE SET NULL,
  data_consolidacao TIMESTAMP NOT NULL DEFAULT NOW(),
  total_funcionarios INT NOT NULL DEFAULT 0,
  total_avaliados INT NOT NULL DEFAULT 0,
  taxa_conclusao DECIMAL(5, 2) DEFAULT 0,
  desempenho_medio DECIMAL(5, 2),
  desempenho_minimo DECIMAL(5, 2),
  desempenho_maximo DECIMAL(5, 2),
  desempenho_mediano DECIMAL(5, 2),
  desvio_padrao DECIMAL(5, 2),
  distribuicao_desempenho JSONB,
  kpis JSONB NOT NULL DEFAULT '{}',
  tendencias JSONB,
  insights TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'processando' CHECK (status IN ('processando', 'concluído', 'erro')),
  criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  criado_por UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  atualizado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE INDEX idx_metricas_consolidadas_ciclo_id ON metricas_consolidadas(ciclo_id);
CREATE INDEX idx_metricas_consolidadas_departamento_id ON metricas_consolidadas(departamento_id);
CREATE INDEX idx_metricas_consolidadas_status ON metricas_consolidadas(status);
CREATE INDEX idx_metricas_consolidadas_data_consolidacao ON metricas_consolidadas(data_consolidacao DESC);

COMMENT ON TABLE metricas_consolidadas IS 'Armazena métricas consolidadas e KPIs por ciclo e departamento';
COMMENT ON COLUMN metricas_consolidadas.taxa_conclusao IS 'Percentual de avaliações concluídas';
COMMENT ON COLUMN metricas_consolidadas.distribuicao_desempenho IS 'Distribuição de frequência por faixa de desempenho';
COMMENT ON COLUMN metricas_consolidadas.kpis IS 'Indicadores-chave de performance em JSON';
