-- Migration 002: Ciclos de Avaliação e Aplicações de Testes
-- Execução: e609e5b8-0fd5-4522-94c6-cc4b518880d9

-- Tabela de Ciclos de Avaliação
CREATE TABLE IF NOT EXISTS ciclos_avaliacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome VARCHAR(200) NOT NULL,
  descricao TEXT,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'rascunho'
    CHECK (status IN ('rascunho', 'ativo', 'encerrado')),
  criado_por UUID NOT NULL REFERENCES usuarios(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de associação Ciclo <-> Teste
CREATE TABLE IF NOT EXISTS ciclo_testes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ciclo_id UUID NOT NULL REFERENCES ciclos_avaliacao(id) ON DELETE CASCADE,
  teste_id UUID NOT NULL REFERENCES testes(id) ON DELETE CASCADE,
  obrigatorio BOOLEAN NOT NULL DEFAULT true,
  prazo_dias INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (ciclo_id, teste_id)
);

-- Tabela de participantes do ciclo
CREATE TABLE IF NOT EXISTS ciclo_participantes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ciclo_id UUID NOT NULL REFERENCES ciclos_avaliacao(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  adicionado_por UUID NOT NULL REFERENCES usuarios(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (ciclo_id, usuario_id)
);

-- Tabela de Aplicações de Teste (instância de um usuário respondendo um teste num ciclo)
CREATE TABLE IF NOT EXISTS aplicacoes_teste (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teste_id UUID NOT NULL REFERENCES testes(id),
  usuario_id UUID NOT NULL REFERENCES usuarios(id),
  ciclo_id UUID REFERENCES ciclos_avaliacao(id),
  status VARCHAR(20) NOT NULL DEFAULT 'em_andamento'
    CHECK (status IN ('em_andamento', 'finalizado', 'expirado')),
  iniciado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  finalizado_em TIMESTAMPTZ,
  tempo_gasto_segundos INTEGER,
  pontuacao_total NUMERIC(8,2),
  percentual_acerto NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de respostas individuais por aplicação
CREATE TABLE IF NOT EXISTS respostas_aplicacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aplicacao_id UUID NOT NULL REFERENCES aplicacoes_teste(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id),
  opcao_id UUID REFERENCES opcoes_resposta(id),
  resposta_texto TEXT,
  pontuacao NUMERIC(6,2),
  respondida_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (aplicacao_id, questao_id)
);

-- Índices de performance
CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_status ON ciclos_avaliacao(status);
CREATE INDEX IF NOT EXISTS idx_ciclos_avaliacao_criado_por ON ciclos_avaliacao(criado_por);
CREATE INDEX IF NOT EXISTS idx_ciclo_testes_ciclo_id ON ciclo_testes(ciclo_id);
CREATE INDEX IF NOT EXISTS idx_ciclo_testes_teste_id ON ciclo_testes(teste_id);
CREATE INDEX IF NOT EXISTS idx_ciclo_participantes_ciclo_id ON ciclo_participantes(ciclo_id);
CREATE INDEX IF NOT EXISTS idx_ciclo_participantes_usuario_id ON ciclo_participantes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_aplicacoes_teste_usuario_id ON aplicacoes_teste(usuario_id);
CREATE INDEX IF NOT EXISTS idx_aplicacoes_teste_teste_id ON aplicacoes_teste(teste_id);
CREATE INDEX IF NOT EXISTS idx_aplicacoes_teste_ciclo_id ON aplicacoes_teste(ciclo_id);
CREATE INDEX IF NOT EXISTS idx_aplicacoes_teste_status ON aplicacoes_teste(status);
CREATE INDEX IF NOT EXISTS idx_respostas_aplicacao_aplicacao_id ON respostas_aplicacao(aplicacao_id);
CREATE INDEX IF NOT EXISTS idx_respostas_aplicacao_questao_id ON respostas_aplicacao(questao_id);

-- Trigger para updated_at em ciclos_avaliacao
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_ciclos_avaliacao_updated_at'
  ) THEN
    CREATE TRIGGER trg_ciclos_avaliacao_updated_at
      BEFORE UPDATE ON ciclos_avaliacao
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_aplicacoes_teste_updated_at'
  ) THEN
    CREATE TRIGGER trg_aplicacoes_teste_updated_at
      BEFORE UPDATE ON aplicacoes_teste
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Coluna 'publicado' na tabela testes (se não existir)
ALTER TABLE testes ADD COLUMN IF NOT EXISTS publicado BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE testes ADD COLUMN IF NOT EXISTS publicado_em TIMESTAMPTZ;
ALTER TABLE testes ADD COLUMN IF NOT EXISTS tempo_estimado_minutos INTEGER;
