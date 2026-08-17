export interface Evolucao {
  id: string;
  usuario_id: string;
  competencia_id: string;
  nivel_anterior: number;
  nivel_atual: number;
  data_avaliacao: Date;
  notas?: string;
  data_criacao: Date;
}

export interface CriarEvolucaoDTO {
  usuario_id: string;
  competencia_id: string;
  nivel_anterior: number;
  nivel_atual: number;
  notas?: string;
}

export interface AtualizarEvolucaoDTO {
  nivel_atual?: number;
  notas?: string;
}
