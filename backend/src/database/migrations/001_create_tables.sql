-- Tabela de usuários
CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  nome_completo VARCHAR(255) NOT NULL,
  departamento VARCHAR(255),
  cargo VARCHAR(255),
  ativo BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT email_format CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Tabela de categorias de testes
CREATE TABLE categorias_testes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(255) UNIQUE NOT NULL,
  descricao TEXT,
  ativa BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de testes
CREATE TABLE testes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  categoria_id UUID NOT NULL REFERENCES categorias_testes(id) ON DELETE RESTRICT,
  tempo_limite_minutos INTEGER,
  ativo BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de questões
CREATE TABLE questoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teste_id UUID NOT NULL REFERENCES testes(id) ON DELETE CASCADE,
  enunciado TEXT NOT NULL,
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('multipla_escolha', 'verdadeiro_falso', 'dissertativa')),
  ordem INTEGER NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT questoes_ordem_unica UNIQUE (teste_id, ordem)
);

-- Tabela de opções de resposta
CREATE TABLE opcoes_resposta (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  correta BOOLEAN DEFAULT false,
  ordem INTEGER NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT opcoes_ordem_unica UNIQUE (questao_id, ordem)
);

-- Tabela de competências
CREATE TABLE competencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(255) UNIQUE NOT NULL,
  descricao TEXT,
  categoria VARCHAR(255) NOT NULL,
  ativa BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de mapeamento de competências para questões
CREATE TABLE mapeamento_competencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  competencia_id UUID NOT NULL REFERENCES competencias(id) ON DELETE CASCADE,
  peso NUMERIC(3,2) NOT NULL CHECK (peso > 0 AND peso <= 1),
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT mapeamento_unico UNIQUE (questao_id, competencia_id)
);

-- Tabela de resultados de testes
CREATE TABLE resultados_testes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  teste_id UUID NOT NULL REFERENCES testes(id) ON DELETE CASCADE,
  pontuacao NUMERIC(10,2) NOT NULL CHECK (pontuacao >= 0),
  percentual NUMERIC(5,2) NOT NULL CHECK (percentual >= 0 AND percentual <= 100),
  respostas_corretas INTEGER NOT NULL CHECK (respostas_corretas >= 0),
  total_questoes INTEGER NOT NULL CHECK (total_questoes > 0),
  tempo_gasto_minutos INTEGER,
  data_realizacao TIMESTAMP NOT NULL,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de perfis de funcionários
CREATE TABLE perfis_funcionarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  cargo VARCHAR(255) NOT NULL,
  nivel_experiencia VARCHAR(50) NOT NULL CHECK (nivel_experiencia IN ('junior', 'pleno', 'senior', 'especialista')),
  area_atuacao VARCHAR(255) NOT NULL,
  data_admissao DATE,
  ativo BOOLEAN DEFAULT true,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de evoluções de competências
CREATE TABLE evolucoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  competencia_id UUID NOT NULL REFERENCES competencias(id) ON DELETE CASCADE,
  nivel_anterior INTEGER NOT NULL CHECK (nivel_anterior >= 0 AND nivel_anterior <= 5),
  nivel_atual INTEGER NOT NULL CHECK (nivel_atual >= 0 AND nivel_atual <= 5),
  data_avaliacao TIMESTAMP NOT NULL,
  notas TEXT,
  data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_ativo ON usuarios(ativo);
CREATE INDEX idx_testes_categoria ON testes(categoria_id);
CREATE INDEX idx_testes_ativo ON testes(ativo);
CREATE INDEX idx_questoes_teste ON questoes(teste_id);
CREATE INDEX idx_opcoes_questao ON opcoes_resposta(questao_id);
CREATE INDEX idx_resultados_usuario ON resultados_testes(usuario_id);
CREATE INDEX idx_resultados_teste ON resultados_testes(teste_id);
CREATE INDEX idx_resultados_data ON resultados_testes(data_realizacao);
CREATE INDEX idx_mapeamento_questao ON mapeamento_competencias(questao_id);
CREATE INDEX idx_mapeamento_competencia ON mapeamento_competencias(competencia_id);
CREATE INDEX idx_perfis_usuario ON perfis_funcionarios(usuario_id);
CREATE INDEX idx_evolucoes_usuario ON evolucoes(usuario_id);
CREATE INDEX idx_evolucoes_competencia ON evolucoes(competencia_id);
