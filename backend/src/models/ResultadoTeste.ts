export interface ResultadoTeste {
  id: string;
  usuario_id: string;
  teste_id: string;
  pontuacao: number;
  percentual: number;
  respostas_corretas: number;
  total_questoes: number;
  tempo_gasto_minutos?: number;
  data_realizacao: Date;
  data_criacao: Date;
}

export interface CriarResultadoTesteDTO {
  usuario_id: string;
  teste_id: string;
  pontuacao: number;
  percentual: number;
  respostas_corretas: number;
  total_questoes: number;
  tempo_gasto_minutos?: number;
}

export interface AtualizarResultadoTesteDTO {
  pontuacao?: number;
  percentual?: number;
  respostas_corretas?: number;
  tempo_gasto_minutos?: number;
}
