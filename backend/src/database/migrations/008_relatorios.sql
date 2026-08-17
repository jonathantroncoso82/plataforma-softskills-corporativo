CREATE TABLE IF NOT EXISTS relatorios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
  ciclo_id UUID NOT NULL REFERENCES ciclos(id) ON DELETE CASCADE,
  perfil_id UUID REFERENCES perfis_detalhados(id) ON DELETE SET NULL,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  tipo_relatorio VARCHAR(100) NOT NULL CHECK (tipo_relatorio IN ('desempenho', 'desenvolvimento', 'potencial', 'customizado')),
  conteudo JSONB NOT NULL DEFAULT '{}',
  status VARCHAR(50) NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho', 'finalizado', 'aprovado', 'entregue')),
  data_geracao TIMESTAMP NOT NULL DEFAULT NOW(),
  data_entrega TIMESTAMP,
  data_aprovacao TIMESTAMP,
  aprovado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  metricas_snapshot JSONB,
  observacoes TEXT,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  criado_por UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  atualizado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE INDEX idx_relatorios_funcionario_id ON relatorios(funcionario_id);
CREATE INDEX idx_relatorios_ciclo_id ON relatorios(ciclo_id);
CREATE INDEX idx_relatorios_perfil_id ON relatorios(perfil_id);
CREATE INDEX idx_relatorios_status ON relatorios(status);
CREATE INDEX idx_relatorios_tipo_relatorio ON relatorios(tipo_relatorio);
CREATE INDEX idx_relatorios_criado_em ON relatorios(criado_em DESC);
CREATE INDEX idx_relatorios_data_geracao ON relatorios(data_geracao DESC);

COMMENT ON TABLE relatorios IS 'Armazena relatórios de desempenho, desenvolvimento e potencial de funcionários';
COMMENT ON COLUMN relatorios.tipo_relatorio IS 'Classificação do tipo de relatório gerado';
COMMENT ON COLUMN relatorios.metricas_snapshot IS 'Snapshot das métricas no momento da geração';
