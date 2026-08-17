export interface ResultadoTeste {
  id: string;
  aplicacao_id: string;
  usuario_id: string;
  teste_id: string;
  escore_total: number;
  escore_percentual: number;
  tempo_total_segundos: number;
  status: 'em_progresso' | 'concluido' | 'cancelado';
  data_inicio: Date;
  data_conclusao?: Date;
  data_atualizacao: Date;
}

export interface CriacaoResultadoTeste {
  aplicacao_id: string;
  usuario_id: string;
  teste_id: string;
}

export interface AtualizacaoResultadoTeste {
  escore_total?: number;
  escore_percentual?: number;
  tempo_total_segundos?: number;
  status?: 'em_progresso' | 'concluido' | 'cancelado';
  data_conclusao?: Date;
}
