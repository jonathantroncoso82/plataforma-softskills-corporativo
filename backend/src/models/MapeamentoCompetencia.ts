export interface MapeamentoCompetencia {
  id: string;
  questao_id: string;
  competencia_id: string;
  peso: number;
  data_criacao: Date;
}

export interface CriarMapeamentoCompetenciaDTO {
  questao_id: string;
  competencia_id: string;
  peso: number;
}

export interface AtualizarMapeamentoCompetenciaDTO {
  peso?: number;
}
