CREATE TABLE IF NOT EXISTS historico_perfis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID NOT NULL REFERENCES perfis_detalhados(id) ON DELETE CASCADE,
  funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
  ciclo_id UUID NOT NULL REFERENCES ciclos(id) ON DELETE CASCADE,
  versao INT NOT NULL DEFAULT 1,
  dados_anteriores JSONB NOT NULL,
  dados_novos JSONB NOT NULL,
  tipo_alteracao VARCHAR(100) NOT NULL,
  descricao_alteracao TEXT,
  criado_em TIMESTAMP NOT NULL DEFAULT NOW(),
  criado_por UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  motivo_alteracao TEXT
);

CREATE INDEX idx_historico_perfis_perfil_id ON historico_perfis(perfil_id);
CREATE INDEX idx_historico_perfis_funcionario_id ON historico_perfis(funcionario_id);
CREATE INDEX idx_historico_perfis_ciclo_id ON historico_perfis(ciclo_id);
CREATE INDEX idx_historico_perfis_criado_em ON historico_perfis(criado_em DESC);
CREATE INDEX idx_historico_perfis_tipo_alteracao ON historico_perfis(tipo_alteracao);

COMMENT ON TABLE historico_perfis IS 'Rastreia alterações e versões dos perfis de funcionários';
COMMENT ON COLUMN historico_perfis.versao IS 'Número sequencial de versão do perfil';
COMMENT ON COLUMN historico_perfis.dados_anteriores IS 'Snapshot dos dados anteriores à alteração';
COMMENT ON COLUMN historico_perfis.dados_novos IS 'Snapshot dos dados após alteração';
