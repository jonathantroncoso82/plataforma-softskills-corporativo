CREATE TABLE categoria_teste (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  ativa BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE questao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria_id UUID NOT NULL REFERENCES categoria_teste(id) ON DELETE CASCADE,
  enunciado TEXT NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  dificuldade VARCHAR(50) DEFAULT 'media',
  ativa BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE opcao_resposta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_id UUID NOT NULL REFERENCES questao(id) ON DELETE CASCADE,
  texto VARCHAR(500) NOT NULL,
  correta BOOLEAN DEFAULT false,
  peso_pontuacao FLOAT DEFAULT 1.0,
  ordem INTEGER,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resultado_teste (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aplicacao_id UUID NOT NULL REFERENCES aplicacao_teste(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
  teste_id UUID NOT NULL REFERENCES teste(id) ON DELETE CASCADE,
  escore_total FLOAT DEFAULT 0.0,
  escore_percentual FLOAT DEFAULT 0.0,
  tempo_total_segundos INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'em_progresso',
  data_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_conclusao TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_resultado_teste_usuario ON resultado_teste(usuario_id);
CREATE INDEX idx_resultado_teste_aplicacao ON resultado_teste(aplicacao_id);
CREATE INDEX idx_resultado_teste_status ON resultado_teste(status);

CREATE TABLE resposta_questao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resultado_teste_id UUID NOT NULL REFERENCES resultado_teste(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questao(id) ON DELETE CASCADE,
  opcao_resposta_id UUID REFERENCES opcao_resposta(id) ON DELETE SET NULL,
  resposta_texto TEXT,
  correta BOOLEAN DEFAULT false,
  pontos_obtidos FLOAT DEFAULT 0.0,
  tempo_resposta_segundos INTEGER DEFAULT 0,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_resposta_questao_resultado ON resposta_questao(resultado_teste_id);
CREATE INDEX idx_resposta_questao_questao ON resposta_questao(questao_id);
