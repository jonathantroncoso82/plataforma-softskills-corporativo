export interface Competencia {
  id: string;
  nome: string;
  descricao?: string;
  categoria: string;
  ativa: boolean;
  data_criacao: Date;
  data_atualizacao: Date;
}

export interface CriarCompetenciaDTO {
  nome: string;
  descricao?: string;
  categoria: string;
}

export interface AtualizarCompetenciaDTO {
  nome?: string;
  descricao?: string;
  categoria?: string;
  ativa?: boolean;
}
