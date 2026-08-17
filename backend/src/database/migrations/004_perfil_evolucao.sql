CREATE TABLE mapeamento_competencia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_id UUID NOT NULL REFERENCES questao(id) ON DELETE CASCADE,
  competencia VARCHAR(255) NOT NULL,
  nivel_esperado VARCHAR(50),
  peso FLOAT DEFAULT 1.0,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_mapeamento_competencia_questao ON mapeamento_competencia(questao_id);

CREATE TABLE perfil_funcionario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  teste_id UUID NOT NULL REFERENCES teste(id) ON DELETE CASCADE,
  escore_geral FLOAT DEFAULT 0.0,
  competencias_fortes TEXT[],
  competencias_fracas TEXT[],
  recomendacoes TEXT,
  data_geracao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_perfil_funcionario_usuario ON perfil_funcionario(usuario_id);
CREATE INDEX idx_perfil_funcionario_teste ON perfil_funcionario(teste_id);

CREATE TABLE evolucao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  teste_id UUID NOT NULL REFERENCES teste(id) ON DELETE CASCADE,
  periodo_inicio DATE NOT NULL,
  periodo_fim DATE NOT NULL,
  escore_inicial FLOAT DEFAULT 0.0,
  escore_final FLOAT DEFAULT 0.0,
  progresso_percentual FLOAT DEFAULT 0.0,
  tendencia VARCHAR(50),
  observacoes TEXT,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evolucao_usuario ON evolucao(usuario_id);
CREATE INDEX idx_evolucao_teste ON evolucao(teste_id);
CREATE INDEX idx_evolucao_periodo ON evolucao(periodo_inicio, periodo_fim);
