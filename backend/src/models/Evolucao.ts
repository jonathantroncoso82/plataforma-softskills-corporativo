export interface Evolucao {
  id: string;
  usuario_id: string;
  teste_id: string;
  periodo_inicio: Date;
  periodo_fim: Date;
  escore_inicial: number;
  escore_final: number;
  progresso_percentual: number;
  tendencia: 'crescente' | 'decrescente' | 'estavel';
  observacoes?: string;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriacaoEvolucao {
  usuario_id: string;
  teste_id: string;
  periodo_inicio: Date;
  periodo_fim: Date;
}
